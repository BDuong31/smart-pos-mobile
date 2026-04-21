import { Stack } from 'expo-router';
import { ProfileProvider } from "@/context/user-context";

export default function MainLayout() {
  return (
    <ProfileProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Luồng Tab chính */}
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        
        {/* Các trang Modal/Detail (Ẩn tabs) */}
        <Stack.Screen name="shift-selection" options={{ headerShown: true, headerTitle: 'Chọn ca' }} />
        <Stack.Screen 
          name="table/[id]" 
          options={{ 
            headerShown: true, 
            headerTitle: 'Chi tiết bàn',
            presentation: 'card' 
          }} 
        />
        <Stack.Screen 
          name="order/create-order" 
          options={{ 
            headerShown: true, 
            headerTitle: 'Tạo đơn hàng',
            presentation: 'fullScreenModal' 
          }} 
        />
        <Stack.Screen 
          name="order/payment" 
          options={{ 
            headerShown: true, 
            headerTitle: 'Thanh toán',
          }} 
        />
      </Stack>
    </ProfileProvider>
  );
}
