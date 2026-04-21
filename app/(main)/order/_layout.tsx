import { Stack } from 'expo-router';
import { Pressable } from 'react-native';
import { Icon, ChevronLeft } from '@gluestack-ui/themed';
import { router } from 'expo-router';

export default function OrderLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTitleAlign: 'center',
        headerLeft: () => (
          <Pressable onPress={() => router.back()} style={{ padding: 8 }}>
            <Icon as={ChevronLeft} size="xl" color="$black" />
          </Pressable>
        ),
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
        // Hiệu ứng chuyển cảnh mượt mà trên cả iOS và Android
        animation: 'slide_from_right',
      }}
    >
      {/* Trang tạo đơn (Menu chọn món) */}
      <Stack.Screen 
        name="create-order" 
        options={{ 
          headerTitle: 'Thêm món mới',
          presentation: 'fullScreenModal' // Hiện lên như một màn hình mới hoàn toàn
        }} 
      />

      {/* Trang tạm tính & Hóa đơn */}
      <Stack.Screen 
        name="checkout" 
        options={{ 
          headerTitle: 'Tạm tính & Hóa đơn',
        }} 
      />

      {/* Trang tách hóa đơn (Modal) */}
      <Stack.Screen 
        name="split-bill" 
        options={{ 
          headerTitle: 'Tách hóa đơn',
          presentation: 'modal' // Hiện dạng popup trượt từ dưới lên (iOS style)
        }} 
      />

      {/* Trang xác nhận thanh toán & In ấn */}
      <Stack.Screen 
        name="payment" 
        options={{ 
          headerTitle: 'Thanh toán',
        }} 
      />
    </Stack>
  );
}