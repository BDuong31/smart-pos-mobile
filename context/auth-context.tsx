import React, { useEffect, useState, createContext, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { getCurrentShift } from '@/apis/shift';

const TOKEN_KEY = 'baso_access_token_mobile';

interface AuthContextType {
    token: string | null;
    setToken: (token: string | null) => Promise<void>;
    isAuthenticated: boolean;
    isLoading: boolean;
    checkShiftStatus: () => Promise<void>; // Hàm để gọi lại sau khi đăng nhập hoặc mở ca
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [token, setTokenState] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasShift, setHasShift] = useState(false);

    const checkShiftStatus = async () => {
        try {
            const currentShift = await getCurrentShift();
            setHasShift(!!(currentShift && currentShift.id));
        } catch (error) {
            setHasShift(false);
        }
    };

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
                if (storedToken) {
                    setTokenState(storedToken);
                    await checkShiftStatus();
                }
            } catch (e) {
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        };
        initializeAuth();
    }, []);

    const setToken = async (newToken: string | null) => {
        setTokenState(newToken);
        if (newToken) await AsyncStorage.setItem(TOKEN_KEY, newToken);
        else await AsyncStorage.removeItem(TOKEN_KEY);
    };

    return (
        <AuthContext.Provider value={{ token, setToken, isAuthenticated: !!token, isLoading, hasShift, checkShiftStatus }}>
            {children}
        </AuthContext.Provider>
    );
};
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};