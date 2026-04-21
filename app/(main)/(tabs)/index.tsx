import React, { useEffect, useState } from "react";
import { 
  Box, VStack, HStack, Heading, Text, Pressable, Icon, ScrollView, 
  Badge, BadgeText, Spinner, useToast, Toast, ToastTitle, Center
} from "@gluestack-ui/themed";
import { RefreshControl } from "react-native";
import { router } from "expo-router";
import { Users, Clock, Search, LayoutGrid } from "lucide-react-native";

// Import API thật của bạn
import { getTables } from "@/apis/table";
import { getZones } from "@/apis/zone";
import { ITableDetail } from "@/interfaces/table";
import { IZone } from "@/interfaces/zone";

export default function TableMapScreen() {
  const toast = useToast();
  
  // States
  const [zones, setZones] = useState<IZone[]>([]);
  const [tables, setTables] = useState<ITableDetail[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // 1. Lấy danh sách Khu vực (Zones)
  const fetchZones = async () => {
    try {
      const response = await getZones({ isActive: true }, 1, 50);
      setZones(response || []);
    } catch (error) {
      console.error("Fetch Zones Error:", error);
    }
  };

  // 2. Lấy danh sách Bàn (Tables) dựa trên Zone đã chọn
  const fetchTables = async () => {
    try {
      // Nếu selectedZoneId là "all", ta truyền undefined hoặc "" cho zoneId tùy backend
      const zoneParam = selectedZoneId === "all" ? undefined : selectedZoneId;
      const response = await getTables({ zoneId: zoneParam }, 1, 100);
      setTables(response || []);
    } catch (error) {
      console.error("Fetch Tables Error:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchZones();
  }, []);

  useEffect(() => {
    fetchTables();
  }, [selectedZoneId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchZones();
    fetchTables();
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'occupied': return { bg: '$red50', border: '$red200', text: '$red700', badge: 'negative', label: 'Có khách' };
      case 'reserved': return { bg: '$amber50', border: '$amber200', text: '$amber700', badge: 'warning', label: 'Đã đặt' };
      case 'available': return { bg: '$green50', border: '$green200', text: '$green700', badge: 'success', label: 'Trống' };
      case 'maintenance': return { bg: '$blue50', border: '$blue200', text: '$blue700', badge: 'info', label: 'Bảo trì' };
      default: return { bg: '$gray50', border: '$gray200', text: '$gray700', badge: 'info', label: 'Không xác định' };
    }
  };

  if (isLoading && !refreshing) {
    return (
      <Box flex={1} justifyContent="center" alignItems="center">
        <Spinner size="large" color="$blue600" />
        <Text mt="$2" size="sm" color="$coolGray500">Đang tải sơ đồ bàn...</Text>
      </Box>
    );
  }

  return (
    <Box flex={1} bg="$white">
      {/* LỌC KHU VỰC (API: getZones) */}
      <Box py="$4" borderBottomWidth={1} borderColor="$coolGray100">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} px="$4">
          <HStack space="md">
            <Pressable onPress={() => setSelectedZoneId('all')}>
              <Box 
                px="$5" py="$2" borderRadius="$full" 
                bg={selectedZoneId === 'all' ? "$black" : "$coolGray50"}
              >
                <Text size="sm" color={selectedZoneId === 'all' ? "$white" : "$coolGray600"} fontWeight="$bold">Tất cả</Text>
              </Box>
            </Pressable>
            {zones.map((zone) => (
              <Pressable key={zone.id} onPress={() => setSelectedZoneId(zone.id)}>
                <Box 
                  px="$5" py="$2" borderRadius="$full" 
                  bg={selectedZoneId === zone.id ? "$black" : "$coolGray50"}
                >
                  <Text size="sm" color={selectedZoneId === zone.id ? "$white" : "$coolGray600"} fontWeight="$bold">{zone.name}</Text>
                </Box>
              </Pressable>
            ))}
          </HStack>
        </ScrollView>
      </Box>

      {/* THỐNG KÊ NHANH */}
      <HStack px="$4" py="$3" justifyContent="space-between" bg="$backgroundLight50">
        <HStack space="md">
          <Text size="xs" color="$coolGray500">Tổng: {tables.length} bàn</Text>
          <Text size="xs" color="$green600">Trống: {tables.filter(t => t.status === 'available').length}</Text>
          <Text size="xs" color="$red600">Đang dùng: {tables.filter(t => t.status === 'occupied').length}</Text>
          <Text size="xs" color="$amber600">Đã đặt: {tables.filter(t => t.status === 'reserved').length}</Text>
          <Text size="xs" color="$blue600">Đang bảo trì: {tables.filter(t => t.status === 'maintenance').length}</Text>
        </HStack>
        <Icon as={Search} size="sm" color="$coolGray400" />
      </HStack>

      {/* LƯỚI BÀN (API: getTables) */}
      <ScrollView 
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <HStack flexWrap="wrap" justifyContent="space-between">
          {tables.length > 0 ? (
            tables.map((table) => {
              const style = getStatusStyles(table.status);
              return (
                <Pressable 
                  key={table.id} 
                  style={{ width: '48%', marginBottom: 16 }}
                  onPress={() => router.push(`/(main)/table/${table.id}` as any)}
                >
                  <Box 
                    bg={style.bg} borderColor={style.border} borderWidth={1.5} 
                    p="$4" borderRadius="$3xl" height={130} justifyContent="space-between"
                  >
                    <VStack>
                      <HStack justifyContent="space-between" alignItems="center">
                        <Heading size="sm" color={style.text} numberOfLines={1} w="60%">{table.name}</Heading>
                        <Badge action={style.badge as any} variant="solid" borderRadius="$full" size="sm">
                          <BadgeText size="xs">{style.label}</BadgeText>
                        </Badge>
                      </HStack>
                      <Text size="xs" color="$coolGray500" mt="$1">Sức chứa: {table.capacity}</Text>
                    </VStack>

                    <HStack justifyContent="space-between" alignItems="center">
                      {table.status === 'occupied' ? (
                        <HStack space="xs" alignItems="center">
                          <Icon as={Users} size="xs" color={style.text} />
                          <Text size="xs" color={style.text} fontWeight="$bold">Đang ngồi</Text>
                        </HStack>
                      ) : table.status === 'reserved' ? (
                        <HStack space="xs" alignItems="center">
                          <Icon as={Users} size="xs" color={style.text} />
                          <Text size="xs" color={style.text} fontWeight="$bold">Đã đặt</Text>
                        </HStack>
                      ) : table.status === 'maintenance' ? (
                        <HStack space="xs" alignItems="center">
                          <Icon as={Users} size="xs" color={style.text} />
                          <Text size="xs" color={style.text} fontWeight="$bold">Đang bảo trì</Text>
                        </HStack>
                      ) : (
                        <Text size="xs" color="$coolGray400">Trống</Text>
                      )}
                      <Icon as={LayoutGrid} size="xs" color={style.text} />
                    </HStack>
                  </Box>
                </Pressable>
              )
            })
          ) : (
            <Center w="100%" py="$20">
              <Text color="$coolGray400">Không có bàn nào ở khu vực này</Text>
            </Center>
          )}
        </HStack>
      </ScrollView>
    </Box>
  );
}