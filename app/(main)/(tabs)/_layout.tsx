import React from 'react';
import { Tabs } from 'expo-router';
import { BottomTabs } from '@/layouts/navigationBar';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomTabs {...props} />}
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerShadowVisible: false, // Xóa đường kẻ dưới header để trông hiện đại hơn
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
          color: '#171717',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Sơ đồ bàn',
        }}
      />
      
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Danh sách đơn hàng',
        }}
      />

      <Tabs.Screen
        name="create-order"
        options={{
          title: 'Tạo đơn mới',
          // Ẩn thanh tab khi vào trang tạo đơn nếu muốn tập trung chọn món
          // tabBarStyle: { display: 'none' } 
        }}
      />

      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Thông báo',
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Tài khoản & Báo cáo',
        }}
      />
    </Tabs>
  );
}