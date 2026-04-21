import React, { useEffect, useState } from "react";
import { 
  Box, VStack, HStack, Heading, Text, Pressable, Icon, ScrollView, 
  Button, ButtonText, Spinner, Badge, BadgeText, Center
} from "@gluestack-ui/themed";
import { useLocalSearchParams, router, Stack } from "expo-router";
import { 
  ChevronLeft, Plus, Receipt, ArrowLeftRight, 
  Clock, Users, Printer, ShoppingCart 
} from "lucide-react-native";

// API & Interfaces
import { getTableById } from "@/apis/table";
import { ITableDetail } from "@/interfaces/table";

export default function TableDetailScreen() {
  const { id } = useLocalSearchParams();
  const [table, setTable] = useState<ITableDetail>();
  const [isLoading, setIsLoading] = useState(true);
  
  // Giả sử sau này bạn có state để lưu đơn hàng hiện tại của bàn này
  const [currentOrder, setCurrentOrder] = useState<any[]>([]); 

  useEffect(() => {
    const fetchTableDetail = async () => {
      try {
        const data = await getTableById(id as string);
        setTable(data);
        // Logic mẫu: Nếu bàn occupied thì fetch thêm đơn hàng, nếu available thì set rỗng
        if (data.status !== 'occupied') {
            setCurrentOrder([]);
        }
      } catch (error) {
        console.error("Lỗi lấy chi tiết bàn:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTableDetail();
  }, [id]);

  if (isLoading) return <Box flex={1} justifyContent="center"><Spinner size="large" color="$blue600" /></Box>;
  if (!table) return <Box flex={1} justifyContent="center"><Text textAlign="center">Không tìm thấy bàn</Text></Box>;

  const isOccupied = table.status === 'occupied';

  return (
    <Box flex={1} bg="$white">
      <Stack.Screen 
        options={{
          headerTitle: `Chi tiết ${table.name}`,
          headerLeft: () => (
            <Pressable onPress={() => router.back()} p="$2">
              <Icon as={ChevronLeft} size="xl" />
            </Pressable>
          ),
          headerRight: () => isOccupied ? (
            <Pressable p="$2">
              <Icon as={Printer} size="lg" color="$blue600" />
            </Pressable>
          ) : null
        }} 
      />

      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 160 }}>
        {/* 1. THÔNG TIN TRẠNG THÁI BÀN */}
        <Box p="$4" bg="$coolGray50" borderBottomWidth={1} borderColor="$coolGray100">
          <HStack justifyContent="space-between" alignItems="center">
            <VStack space="xs">
              <HStack space="sm" alignItems="center">
                <Badge action={isOccupied ? "negative" : "success"} variant="solid" borderRadius="$full">
                  <BadgeText>{isOccupied ? "ĐANG PHỤC VỤ" : "BÀN TRỐNG"}</BadgeText>
                </Badge>
                <Text size="sm" color="$coolGray500">{table.zone?.name}</Text>
              </HStack>
              <HStack space="md" mt="$1">
                <HStack space="xs" alignItems="center">
                  <Icon as={Users} size="xs" color="$coolGray400" />
                  <Text size="xs">Sức chứa: {table.capacity}</Text>
                </HStack>
              </HStack>
            </VStack>
            
            {isOccupied && (
              <VStack alignItems="flex-end">
                <Text size="xs" color="$coolGray500">Tạm tính</Text>
                <Heading size="lg" color="$blue600">0đ</Heading>
              </VStack>
            )}
          </HStack>
        </Box>

        {/* 2. NỘI DUNG ĐƠN HÀNG */}
        <Box p="$4" flex={1}>
          {currentOrder.length > 0 ? (
            <VStack space="lg">
              <Heading size="md" mb="$2">Danh sách món</Heading>
              {/* Render danh sách món ở đây */}
            </VStack>
          ) : (
            /* TRẠNG THÁI TRỐNG - Khi chưa có món ăn */
            <Center flex={1} mt="$20">
              <Box bg="$coolGray50" p="$6" borderRadius="$full" mb="$4">
                <Icon as={ShoppingCart} size={48} color="$coolGray300" />
              </Box>
              <Heading size="sm" color="$coolGray800">Bàn chưa có món nào</Heading>
              <Text size="xs" color="$coolGray500" textAlign="center" mt="$2" px="$10">
                Chạm vào nút "Thêm món" bên dưới để bắt đầu phục vụ bàn này.
              </Text>
            </Center>
          )}
        </Box>
      </ScrollView>

      {/* 3. THANH HÀNH ĐỘNG DƯỚI CÙNG */}
      <Box 
        position="absolute" bottom={0} left={0} right={0} 
        bg="$white" p="$4" borderTopWidth={1} borderColor="$coolGray100"
        style={{ paddingBottom: 34 }} // Tối ưu cho iPhone (Safe Area)
      >
        <VStack space="md">
          <HStack space="md">
            {/* Nút Chuyển bàn: Chỉ hiện khi bàn đang có khách */}
            {isOccupied && (
              <Button 
                flex={1} variant="outline" action="primary" 
                onPress={() => router.push('/(main)/table/transfer')}
                borderColor="$blue600"
              >
                <Icon as={ArrowLeftRight} mr="$2" color="$blue600" size="sm" />
                <ButtonText color="$blue600">Chuyển</ButtonText>
              </Button>
            )}

            {/* Nút Gọi món mới */}
            <Button 
              flex={2} action="primary" bg="$blue600"
              onPress={() => router.push({
                pathname: '/(main)/order/create-order',
                params: { tableId: id, tableName: table.name }
              })}
            >
              <Icon as={Plus} mr="$2" color="$white" size="sm" />
              <ButtonText>{isOccupied ? "Thêm món" : "Mở bàn / Gọi món"}</ButtonText>
            </Button>
          </HStack>

          {/* Nút Thanh toán: Chỉ hiện khi có món trong đơn hàng */}
          {isOccupied && (
            <Button 
              action="negative" bg="$red600" h={55}
              onPress={() => router.push('/(main)/order/checkout')}
            >
              <Icon as={Receipt} mr="$2" color="$white" />
              <ButtonText fontWeight="$bold">TẠM TÍNH / THANH TOÁN</ButtonText>
            </Button>
          )}
        </VStack>
      </Box>
    </Box>
  );
}