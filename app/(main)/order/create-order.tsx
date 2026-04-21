import React, { useEffect, useState } from "react";
import { 
  Box, VStack, HStack, Heading, Text, Pressable, Icon, ScrollView, 
  Input, InputField, Button, ButtonText, Center, Spinner, Badge, BadgeText,
  Actionsheet, ActionsheetBackdrop, ActionsheetContent, ActionsheetDragIndicator
} from "@gluestack-ui/themed";
import { useLocalSearchParams, router } from "expo-router";
import { Search, Plus, Minus, ShoppingCart, LayoutGrid, CheckCircle2 } from "lucide-react-native";

// API & Interfaces
import { getProducts } from "@/apis/product"; 
import { getCategories } from "@/apis/category";
import { getProductOptionConfigs, getOptionById, getOptionItems } from "@/apis/option";
import { ICategory } from "@/interfaces/category";
import { IProductDetails } from "@/interfaces/product";
import { IOption, IOptionItem } from "@/interfaces/option";
import { getVariants } from "@/apis/variant";
import { IVariant } from "@/interfaces/variant";

export default function CreateOrderScreen() {
  const { tableId, tableName } = useLocalSearchParams();
  
  // --- STATES ---
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [cart, setCart] = useState<any[]>([]);
  const [products, setProducts] = useState<IProductDetails[]>([]);
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [variants, setVariants] = useState<IVariant[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // States cho Option Sheet
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<IProductDetails | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<IVariant | null>(null);
  const [optionGroups, setOptionGroups] = useState<any[]>([]); // Sẽ chứa { ...group, items: [] }
  const [sheetSelections, setSheetSelections] = useState<Record<string, any>>({});
  const [isSheetLoading, setIsSheetLoading] = useState(false);

  // --- FETCH DATA BAN ĐẦU ---
  const fetchData = async () => {
    try {
      const catRes = await getCategories(undefined, undefined, 1, 100);
      setCategories(catRes.data || catRes);
      const prodRes = await getProducts({}, 1, 100);
      setProducts(prodRes.data || prodRes);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Filter sản phẩm
  useEffect(() => {
    const filterProducts = async () => {
      try {
        const res = await getProducts({
          categoryId: selectedCategoryId === "all" ? undefined : selectedCategoryId,
          name: searchQuery || undefined
        }, 1, 100);
        setProducts(res.data || res);
      } catch (e) { console.error(e); }
    };
    filterProducts();
  }, [selectedCategoryId, searchQuery]);

  // --- LOGIC OPTION SHEET (FIXED) ---
  const handleOpenOptions = async (product: IProductDetails) => {
    setActiveProduct(product);
    setIsSheetOpen(true);
    setIsSheetLoading(true);
    
    // RESET các lựa chọn cũ ngay lập tức
    setSheetSelections({}); 
    setSelectedVariant(null);
    setOptionGroups([]); 
    setVariants([]);

    try {
      // 1. Fetch Variants
      const variantRes = await getVariants({ productId: String(product.id) }, 1, 100);
      const variantData = variantRes.data || variantRes;
      setVariants(variantData);
      if (variantData.length > 0) setSelectedVariant(variantData[0]);

      // 2. Fetch Option Configs
      const configRes = await getProductOptionConfigs(String(product.id), undefined, 1, 100);
      const configData = configRes || configRes;

      // 3. XỬ LÝ OPTIONS (Gộp chung để set state 1 lần)
      configData.map(async (conf: any) => {
        const groupRes: IOption = await getOptionById(conf.optionGroupId);
        const itemsRes: IOptionItem[] = await getOptionItems(conf.optionGroupId, undefined, undefined, 1, 100);
        
        setOptionGroups(prev => [...prev, { group: groupRes, items: itemsRes }]);
      });
    } catch (e) {
      console.error("Lỗi fetch options:", e);
    } finally {
      setIsSheetLoading(false);
    }
  };

  const toggleOptionItem = (groupId: string, item: IOptionItem, isMulti: boolean) => {
    setSheetSelections(prev => {
      const current = prev[groupId] || [];
      if (isMulti) {
        const exists = current.find((i: any) => i.id === item.id);
        return { ...prev, [groupId]: exists ? current.filter((i: any) => i.id !== item.id) : [...current, item] };
      }
      return { ...prev, [groupId]: [item] };
    });
  };

  const calculateSheetTotal = () => {
    let extra = 0;
    Object.values(sheetSelections).forEach((items: any) => {
      items.forEach((i: any) => extra += i.priceExtra);
    });
    // logic: basePrice + priceDiff của Variant + extra của Options
    const base = activeProduct?.basePrice || 0;
    const diff = selectedVariant?.priceDiff || 0;
    return base + diff + extra;
  };

  const confirmToCart = () => {
    const finalItem = {
      ...activeProduct,
      cartId: Date.now(),
      variant: selectedVariant,
      selectedOptions: sheetSelections,
      finalPrice: calculateSheetTotal(),
      quantity: 1
    };
    setCart(prev => [...prev, finalItem]);
    setIsSheetOpen(false);
  };

  const totalPrice = cart.reduce((sum, item) => sum + (item.finalPrice * item.quantity), 0);

  return (
    <Box flex={1} bg="$white">
      {/* 1. TOP BAR */}
      <VStack p="$4" space="md" borderBottomWidth={1} borderColor="$coolGray100">
        <Heading size="md">Menu: {tableName}</Heading>
        <Input variant="rounded" bg="$coolGray50" borderWidth={0}>
          <InputField placeholder="Tìm món..." onChangeText={setSearchQuery} />
        </Input>
      </VStack>

      <HStack flex={1}>
        {/* 2. CATEGORIES */}
        <VStack w={120} bg="$coolGray50" borderRightWidth={1} borderColor="$coolGray100">
          <ScrollView>
            <Pressable p="$4" onPress={() => setSelectedCategoryId("all")}>
              <Text size="xs" bold={selectedCategoryId === "all"}>Tất cả</Text>
            </Pressable>
            {categories.map(cat => (
              <Pressable key={cat.id} p="$4" onPress={() => setSelectedCategoryId(cat.id)}>
                <Text size="xs" bold={selectedCategoryId === cat.id}>{cat.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </VStack>

        {/* 3. PRODUCTS */}
        <ScrollView flex={1} p="$3">
          {isLoading ? <Spinner size="small" /> : (
            <HStack flexWrap="wrap" justifyContent="space-between">
              {products.map(product => (
                <Pressable key={product.id} w="48%" mb="$4" onPress={() => handleOpenOptions(product)}>
                  <Box borderRadius="$2xl" borderWidth={1} borderColor="$coolGray100" overflow="hidden" bg="$white">
                    <Box h={100} bg="$coolGray100" />
                    <VStack p="$2">
                      <Text size="xs" bold numberOfLines={1}>{product.name}</Text>
                      <Text size="sm" color="$blue600" bold>{product.basePrice.toLocaleString()}đ</Text>
                    </VStack>
                  </Box>
                </Pressable>
              ))}
            </HStack>
          )}
        </ScrollView>
      </HStack>

      {/* 4. ACTIONSHEET */}
      <Actionsheet isOpen={isSheetOpen} onClose={() => setIsSheetOpen(false)}>
        <ActionsheetBackdrop />
        <ActionsheetContent maxHeight="85%">
          <ActionsheetDragIndicator />
          <ScrollView w="100%" p="$4" showsVerticalScrollIndicator={false}>
            {isSheetLoading ? <Spinner size="large" /> : (
              <VStack space="xl" pb="$20">
                <Heading size="md">{activeProduct?.name}</Heading>

                {/* BIẾN THỂ */}
                {variants.length > 0 && (
                  <VStack space="sm">
                    <Text bold size="sm">Kích cỡ / Loại</Text>
                    <HStack space="sm" flexWrap="wrap">
                      {variants.map((v) => {
                        const isSelected = selectedVariant?.id === v.id;
                        return (
                          <Pressable 
                            key={v.id} 
                            onPress={() => setSelectedVariant(v)}
                            px="$4" py="$2" borderRadius="$full" borderWidth={1}
                            borderColor={isSelected ? "$blue600" : "$coolGray200"}
                            bg={isSelected ? "$blue50" : "transparent"}
                          >
                            <Text size="xs" color={isSelected ? "$blue600" : "$coolGray700"} bold={isSelected}>
                              {v.name} (+{v.priceDiff.toLocaleString()}đ)
                            </Text>
                          </Pressable>
                        )
                      })}
                    </HStack>
                  </VStack>
                )}

                {/* OPTIONS */}
                {optionGroups.map(group => {
                    console.log(group.name);
                return (
                  <VStack key={group.id} space="sm">
                    <Text bold size="sm">{group[0]?.name} {group.isMultiSelect ? "(Nhiều)" : "(Chọn 1)"}</Text>
                    {group.items?.map((item: IOptionItem) => {
                      const isSelected = sheetSelections[group.id]?.find((i: any) => i.id === item.id);
                      return (
                        <Pressable key={item.id} onPress={() => toggleOptionItem(group.id, item, group.isMultiSelect)}>
                          <HStack p="$3" borderRadius="$lg" borderWidth={1} borderColor={isSelected ? "$blue600" : "$coolGray100"} bg={isSelected ? "$blue50" : "transparent"} justifyContent="space-between" alignItems="center">
                            <VStack>
                              <Text size="sm" bold={isSelected}>{item.name}</Text>
                              <Text size="xs" color="$coolGray500">+{item.priceExtra.toLocaleString()}đ</Text>
                            </VStack>
                            {isSelected && <Icon as={CheckCircle2} color="$blue600" size="sm" />}
                          </HStack>
                        </Pressable>
                      );
                    })}
                  </VStack>
                )})}
              </VStack>
            )}
          </ScrollView>
          <Box w="100%" p="$4" borderTopWidth={1} borderColor="$coolGray100">
            <Button bg="$blue600" h={50} onPress={confirmToCart}>
              <ButtonText>THÊM • {calculateSheetTotal().toLocaleString()}đ</ButtonText>
            </Button>
          </Box>
        </ActionsheetContent>
      </Actionsheet>

      {/* CART SUMMARY */}
      {cart.length > 0 && (
        <Box position="absolute" bottom={30} left={20} right={20} bg="$black" p="$4" borderRadius="$2xl">
          <HStack justifyContent="space-between" alignItems="center">
            <VStack>
              <Text color="white" bold>{cart.length} món</Text>
              <Text color="$coolGray300" size="xs">{totalPrice.toLocaleString()}đ</Text>
            </VStack>
            <Button bg="$blue600" onPress={() => router.push({ pathname: "/(main)/order/checkout", params: { tableId, cartData: JSON.stringify(cart) } })}>
              <ButtonText bold>XÁC NHẬN</ButtonText>
            </Button>
          </HStack>
        </Box>
      )}
    </Box>
  );
}