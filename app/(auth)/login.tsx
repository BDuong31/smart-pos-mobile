import React, { useState } from 'react';
import { 
  Box, VStack, Heading, Text, Input, InputField, Button, ButtonText, 
  FormControl, FormControlLabel, FormControlLabelText, 
  Center, InputSlot, InputIcon, ScrollView, Image,
  ButtonSpinner,
  HStack,
  Pressable
} from '@gluestack-ui/themed';
import { KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Import API & Context
import { useAuth } from '@/context/auth-context';
import { login } from '@/apis/auth';
import SplashScreen from '@/components/loading';

export default function LoginView() {
  const { setToken } = useAuth(); 
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPass, setShowPass] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const handleLogin = async () => {
    // Validate inputs
    if (!username || !password) {
        Alert.alert('Login Failed', 'Please fill in all fields.');
        return;
    }

    if (password.length < 6) {
        Alert.alert('Login Failed', 'Password must be at least 6 characters.');
        return;
    }

    setLoading(true);
    try {
      console.log("Attempting login with:", { username });
      const response = await login({ username, password });
      
      console.log("Login Response:", response);
      if (response) {
          setToken(response.accessToken);
          router.replace('/'); 
      }
    } catch (err) {
      console.log("Login Error:", err);
      Alert.alert('Login Failed', 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <SplashScreen/>;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={{ flex: 1 }}
    >
      <Box flex={1} bg="$white">
        {/* Decorative Background Elements */}
        <Box position="absolute" top={-50} right={-50} w={200} h={200} bg="$coolGray100" borderRadius="$full" zIndex={-1} opacity={0.5} />
        <Box position="absolute" bottom={50} left={-50} w={150} h={150} bg="$blue50" borderRadius="$full" zIndex={-1} opacity={0.5} />

        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
          <Box p="$6" w="100%" maxWidth={500} alignSelf="center">
            <VStack space="4xl">
              
              {/* Header Section */}
              <Center>
                    <Image 
                        source={require("../../assets/images/logo.png")} 
                        alt="Baso Kicks Logo" 
                        size="md"
                        resizeMode="contain" 
                    />
                <Heading size="3xl" color="$black" fontWeight="$extrabold">Baso Corner</Heading>
                <Text size="md" color="$coolGray500" fontWeight="$medium" mt="$2">Nhân viên đăng nhập</Text>
              </Center>

              {/* Login Form Section */}
              <VStack space="xl">
                
                {/* Email Input */}
                <FormControl>
                    <FormControlLabel mb="$2">
                        <FormControlLabelText color="$coolGray800" fontWeight="$bold">Tên đăng nhập hoặc email</FormControlLabelText>
                    </FormControlLabel>
                    <Input size="xl" borderRadius={8} borderWidth={1} borderColor="$coolGray200" bg="$coolGray50" $focus-borderColor="$black" $focus-bg="$white">
                        <InputField
                            placeholder="Nhập tên đăng nhập hoặc email"
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            keyboardType="text"
                            pl="$3"
                            color="$coolGray800"
                        />
                    </Input>
                </FormControl>

                <FormControl>
                    <FormControlLabel mb="$2">
                        <FormControlLabelText color="$coolGray800" fontWeight="$bold">Mật khẩu</FormControlLabelText>
                    </FormControlLabel>
                    <Input size="xl" borderRadius={8} borderWidth={1} borderColor="$coolGray200" bg="$coolGray50" $focus-borderColor="$black" $focus-bg="$white">
                        <InputField 
                            type={showPass ? "text" : "password"} 
                            placeholder="Nhập mật khẩu"
                            value={password}
                            onChangeText={setPassword}
                            pl="$3"
                            color="$coolGray800"
                        />
                        <InputSlot pr="$4" onPress={() => setShowPass(!showPass)}>
                            <InputIcon as={showPass ? Eye : EyeOff} color="$coolGray400"/>
                        </InputSlot>
                    </Input>
                </FormControl>

                {/* Login Button */}
                <Button 
                  size="xl" 
                  mt="$4" 
                  bg="$black" 
                  borderRadius={8}
                  isDisabled={loading} 
                  onPress={handleLogin}
                  $active-bg="$coolGray800"
                  shadowColor="$black"
                  shadowOpacity={0.2}
                  shadowRadius={4}
                  elevation={3}
                >
                  {loading && <ButtonSpinner mr="$2" color="$white"/>}
                  <ButtonText fontWeight="$bold" fontSize="$lg">Đăng nhập</ButtonText>
                </Button>
              </VStack>

            </VStack>
          </Box>
        </ScrollView>
      </Box>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}