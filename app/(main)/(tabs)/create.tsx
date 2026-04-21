import React, { useState, useEffect } from "react";
import { 
  Box, VStack, HStack, Heading, Text, Pressable, Icon, ScrollView, 
  Input, InputField, Button, ButtonText, Image, Center, Spinner
} from "@gluestack-ui/themed";
import { useLocalSearchParams, router } from "expo-router";
import { Search, Plus, Minus, ShoppingCart, Trash2 } from "lucide-react-native";

// Giả sử bạn có API lấy sản phẩm
// import { getProducts } from "@/apis/product"; 
// import { getCategories } from "@/apis/category";

export default function CreateOrderScreen() {
  const { tableId, tableName } = useLocalSearchParams();
  
  // States
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [cart, setCart] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Logic: Thêm vào giỏ
  const handleAddToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  // Logic: Giảm số lượng / Xóa
  const handleRemoveFromCart = (id: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === id);
      if (existing?.quantity === 1) {
        return prev.filter(i => i.id !== id);
      }
      return prev.map(i => i.id === id ? { ...i, quantity: i.quantity - 1 } : i);
    });
  };

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <Box flex={1} bg="$white">
      {/* 1. THANH TÌM KIẾM & THÔNG TIN BÀN */}
      <VStack p="$4" space="md" bg="$white" borderBottomWidth={1} borderColor="$coolGray100">
        <HStack justifyContent="space-between" alignItems="center">
          <VStack>
            <Heading size="md">Thực đơn</Heading>
            <Text size="xs" color="$blue600">Đang chọn cho: {tableName || "Mang về"}</Text>
          </VStack>
          <Badge action="info" variant="outline" borderRadius="$full">
             <BadgeText size="xs">{cart.length} món đã chọn</BadgeText>
          </Badge>
        </HStack>
        
        <Input variant="rounded" size="md" bg="$coolGray50" borderWidth={0}>
          <Center pl="$3"><Icon as={Search} size="sm" color="$coolGray400" /></Center>
          <InputField 
            placeholder="Tìm món ăn nhanh..." 
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </Input>
      </VStack>

      <HStack flex={1}>
        {/* 2. DANH MỤC (BÊN TRÁI) */}
        <VStack w={100} bg="$coolGray50" borderRightWidth={1} borderColor="$coolGray100">
          <ScrollView showsVerticalScrollIndicator={false}>
            {["Tất cả", "Món chính", "Đồ uống", "Ăn vặt", "Combo"].map((cat) => (
              <Pressable 
                key={cat} 
                py="$5" px="$2"
                bg={selectedCategory === cat ? "$white" : "transparent"}
                onPress={() => setSelectedCategory(cat)}
                borderLeftWidth={selectedCategory === cat ? 4 : 0}
                borderLeftColor="$blue600"
              >
                <Text 
                  size="xs" 
                  textAlign="center" 
                  fontWeight={selectedCategory === cat ? "bold" : "normal"}
                  color={selectedCategory === cat ? "$blue600" : "$coolGray600"}
                >
                  {cat}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </VStack>

        {/* 3. DANH SÁCH SẢN PHẨM (BÊN PHẢI) */}
        <ScrollView flex={1} p="$3" contentContainerStyle={{ paddingBottom: 100 }}>
          <HStack flexWrap="wrap" justifyContent="space-between">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
              const itemInCart = cart.find(c => c.id === String(i));
              return (
                <Box key={i} w="48%" mb="$4" bg="$white" borderRadius="$2xl" borderWidth={1} borderColor="$coolGray100" overflow="hidden">
                  <Box h={100} bg="$coolGray100" justifyContent="center" alignItems="center">
                     <Icon as={LayoutGrid} color="$coolGray300" size="xl" />
                  </Box>
                  <VStack p="$3" space="xs">
                    <Text size="xs" fontWeight="bold" numberOfLines={1}>Món ăn số {i}</Text>
                    <Text size="sm" color="$blue600" fontWeight="bold">120,000đ</Text>
                    
                    {itemInCart ? (
                      <HStack justifyContent="space-between" alignItems="center" mt="$2" bg="$blue50" borderRadius="$lg" p="$1">
                        <Pressable onPress={() => handleRemoveFromCart(String(i))} p="$1">
                          <Icon as={Minus} size="xs" color="$blue600" />
                        </Pressable>
                        <Text size="sm" fontWeight="bold">{itemInCart.quantity}</Text>
                        <Pressable onPress={() => handleAddToCart({id: String(i), name: `Món ${i}`, price: 120000})} p="$1">
                          <Icon as={Plus} size="xs" color="$blue600" />
                        </Pressable>
                      </HStack>
                    ) : (
                      <Button 
                        size="xs" action="primary" variant="outline" mt="$2" borderRadius="$lg"
                        onPress={() => handleAddToCart({id: String(i), name: `Món ${i}`, price: 120000})}
                      >
                        <ButtonText size="xs">Thêm món</ButtonText>
                      </Button>
                    )}
                  </VStack>
                </Box>
              )
            })}
          </HStack>
        </ScrollView>
      </HStack>

      {/* 4. THANH TỔNG TIỀN (CHỈ HIỆN KHI CÓ MÓN) */}
      {cart.length > 0 && (
        <Box 
          position="absolute" bottom={30} left={20} right={20} 
          bg="$black" p="$4" borderRadius="$2xl"
          style={{ elevation: 10, shadowColor: '#000', shadowOpacity: 0.3 }}
        >
          <HStack justifyContent="space-between" alignItems="center">
            <VStack>
              <Text color="$coolGray400" size="xs">Tổng cộng ({cart.length} món)</Text>
              <Heading color="$white" size="md">{totalPrice.toLocaleString()}đ</Heading>
            </VStack>
            <Button 
              size="md" bg="$blue600" borderRadius="$xl"
              onPress={() => router.push({
                pathname: "/(main)/order/checkout",
                params: { tableId, cartData: JSON.stringify(cart) }
              })}
            >
              <ButtonText fontWeight="bold">XÁC NHẬN</ButtonText>
            </Button>
          </HStack>
        </Box>
      )}
    </Box>
  );
}