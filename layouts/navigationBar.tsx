import React from 'react';
import { TouchableOpacity, Platform } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Box, VStack, Center, Badge, BadgeText } from '@gluestack-ui/themed';
import { 
  LayoutGrid, 
  ClipboardList, 
  Plus, 
  Bell, 
  UserCircle 
} from 'lucide-react-native';

// Khai báo các route tương ứng với cấu trúc file trong app/(tabs)/
const allowedTabs = ["index", "orders", "create-order", "notifications", "profile"];

export const BottomTabs = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const focusedRoute = state.routes[state.index];
  const focusedDescriptor = descriptors[focusedRoute.key];
  const focusedOptions = focusedDescriptor.options;

  if (focusedOptions.tabBarStyle?.display === "none") return null;

  const filteredRoutes = state.routes.filter((route) =>
    allowedTabs.includes(route.name)
  );

  return (
    <Box 
      position="absolute"
      bottom={Platform.OS === 'ios' ? 30 : 20}
      left={15}
      right={15}
      bg="$white"
      borderRadius="$3xl"
      height={75}
      shadowColor="#000"
      shadowOffset={{ width: 0, height: 8 }}
      shadowOpacity={0.15}
      shadowRadius={12}
      elevation={8}
      flexDirection="row"
      alignItems="center"
      justifyContent="space-around"
      borderWidth={1}
      borderColor="$coolGray100"
      px="$2"
    >
      {filteredRoutes.map((route) => {
        const isFocused = state.index === state.routes.indexOf(route);

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        // Cấu hình Icon và Label cho POS
        let IconComponent;
        let isSpecial = false; // Nút tạo đơn ở giữa
        
        switch (route.name) {
          case 'index':
            IconComponent = LayoutGrid;
            break;
          case 'orders':
            IconComponent = ClipboardList;
            break;
          case 'create-order':
            IconComponent = Plus;
            isSpecial = true;
            break;
          case 'notifications':
            IconComponent = Bell;
            break;
          case 'profile':
            IconComponent = UserCircle;
            break;
          default:
            IconComponent = LayoutGrid;
        }

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={0.7}
            style={{ flex: 1, alignItems: 'center' }}
          >
            {isSpecial ? (
              /* Nút Tạo Đơn Nổi Bật */
              <Center 
                bg="$blue600" 
                w={55} h={55} 
                borderRadius="$2xl"
                marginTop={-35}
                shadowColor="$blue600"
                shadowOffset={{ width: 0, height: 4 }}
                shadowOpacity={0.4}
                elevation={6}
              >
                <IconComponent size={30} color="#fff" strokeWidth={3} />
              </Center>
            ) : (
              /* Các Icon Thông Thường */
              <VStack alignItems="center" space="xs">
                <Box position="relative">
                  <IconComponent 
                    size={24} 
                    color={isFocused ? "$blue600" : "#A3A3A3"} 
                    strokeWidth={isFocused ? 2.5 : 2}
                  />
                  {/* Badge cho thông báo đơn QR */}
                  {route.name === 'notifications' && (
                    <Box 
                      position="absolute" top={-4} right={-6}
                      bg="$red500" borderRadius="$full" px="$1" minWidth={16} h={16}
                      justifyContent="center" alignItems="center"
                    >
                      <BadgeText color="white" fontSize={10} fontWeight="bold">3</BadgeText>
                    </Box>
                  )}
                </Box>
                <Box 
                  h={4} w={4} borderRadius="$full" 
                  bg={isFocused ? "$blue600" : "transparent"} 
                  mt="$1"
                />
              </VStack>
            )}
          </TouchableOpacity>
        );
      })}
    </Box>
  );
};