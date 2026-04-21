import React, { useState } from 'react';
import { 
  Box, VStack, HStack, Heading, Text, 
  Input, InputField, Button, ButtonText, 
  Icon, Image, Center, useToast, 
  Toast, ToastTitle, ToastDescription, Pressable
} from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Banknote, Clock, ArrowRight, LogOut } from 'lucide-react-native';
import { useUserProfile } from '@/context/user-context';
import { checkIn } from '@/apis/shift'; // Giả sử bạn có API này

export default function ShiftSelectionScreen() {
  const { userProfile } = useUserProfile();
  const toast = useToast();
  
  // State quản lý tiền mặt đầu ca (cashStart)
  const [cashStart, setCashStart] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenShift = async () => {
    // Validate cơ bản trước khi gọi API
    const amount = parseFloat(cashStart);
    
    if (isNaN(amount) || amount < 0) {
      return toast.show({
        placement: "top",
        render: ({ id }) => (
          <Toast nativeID={id} action="error" variant="accent">
            <ToastTitle>Lỗi nhập liệu</ToastTitle>
            <ToastDescription>Số tiền mặt đầu ca không được âm.</ToastDescription>
          </Toast>
        ),
      });
    }

    setIsSubmitting(true);
    try {
      const dto: ShiftCreateDTO = {
        userId: userProfile?.id,
        cashStart: amount,
        startTime: new Date(),
      };
      await checkIn(dto);

      toast.show({
        placement: "top",
        render: ({ id }) => (
          <Toast nativeID={id} action="success" variant="accent">
            <ToastTitle>Mở ca thành công</ToastTitle>
            <ToastDescription>Chào mừng bạn vào ca làm việc!</ToastDescription>
          </Toast>
        ),
      });

      // Chuyển vào trang chủ sơ đồ bàn
      router.replace('/(main)/(tabs)');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <Box flex={1} px="$6" justifyContent="center">
        
        {/* Header & Logo */}
        <Center mb="$8">
          <Box bg="$blue50" p="$4" borderRadius="$full" mb="$4">
            <Icon as={Clock} size={48} color="$blue600" />
          </Box>
          <Heading size="xl" textAlign="center">Bắt đầu ca làm việc</Heading>
          <Text color="$coolGray500" textAlign="center" mt="$2">
            Chào {userProfile?.fullName || 'Nhân viên'}, vui lòng xác nhận tiền mặt đầu ca để tiếp tục.
          </Text>
        </Center>

        {/* Form nhập tiền */}
        <VStack space="xl">
          <VStack space="xs">
            <Text size="sm" fontWeight="$bold" color="$coolGray700">Tiền mặt bàn giao đầu ca (VNĐ)</Text>
            <Input variant="outline" size="lg" isDisabled={isSubmitting} borderRadius="$xl">
              <Center pl="$3">
                <Icon as={Banknote} color="$coolGray400" />
              </Center>
              <InputField 
                placeholder="Ví dụ: 500,000" 
                keyboardType="numeric"
                value={cashStart}
                onChangeText={setCashStart}
              />
            </Input>
          </VStack>

          <Button 
            size="lg" 
            bg="$blue600" 
            onPress={handleOpenShift} 
            isDisabled={isSubmitting || !cashStart}
            borderRadius="$xl"
            h={60}
          >
            {isSubmitting ? (
              <ButtonText>ĐANG MỞ CA...</ButtonText>
            ) : (
              <HStack space="sm" alignItems="center">
                <ButtonText>VÀO CA NGAY</ButtonText>
                <Icon as={ArrowRight} color="$white" size="sm" />
              </HStack>
            )}
          </Button>

          {/* Nút Đăng xuất nếu nhầm tài khoản */}
          <Pressable 
            onPress={() => router.replace('/login')}
            style={{ marginTop: 16 }}
          >
            <HStack justifyContent="center" alignItems="center" space="xs">
              <Icon as={LogOut} size="xs" color="$red500" />
              <Text color="$red500" size="sm" fontWeight="$bold">Đăng xuất tài khoản</Text>
            </HStack>
          </Pressable>
        </VStack>

        {/* Tips */}
        <Box mt="$10" p="$4" bg="$coolGray50" borderRadius="$lg" borderWidth={1} borderColor="$coolGray100">
          <HStack space="xs">
            <Text size="xs" color="$coolGray400" italic>
              * Lưu ý: Số tiền này dùng để đối soát với tiền mặt cuối ca khi bạn thực hiện Checkout.
            </Text>
          </HStack>
        </Box>
      </Box>
    </SafeAreaView>
  );
}