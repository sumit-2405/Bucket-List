'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { account, ID } from '@/lib/appwrite';
import { Models, OAuthProvider } from 'appwrite';
import { useRouter, useSearchParams } from 'next/navigation';

interface AuthContextType {
    user: Models.User<Models.Preferences> | null;
    loading: boolean;
    loginWithGoogle: () => void;
    loginWithEmail: (email: string, password: string) => Promise<void>;
    signupWithEmail: (email: string, password: string, name: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkSession();
    }, []);

    const checkSession = async () => {
        try {
            const sessionUser = await account.get();
            setUser(sessionUser);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const loginWithGoogle = () => {
        account.createOAuth2Token(
            OAuthProvider.Google,
            `${window.location.origin}/dashboard`,
            `${window.location.origin}/`
        );
    };

    const loginWithEmail = async (email: string, password: string) => {
        await account.createEmailPasswordSession(email, password);
        await checkSession();
    };

    const signupWithEmail = async (email: string, password: string, name: string) => {
        await account.create(ID.unique(), email, password, name);
        await loginWithEmail(email, password);
    };

    const logout = async () => {
        try {
            await account.deleteSession('current');
            setUser(null);
            window.location.href = '/';
        } catch (error) {
            console.error('Logout failed', error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, loginWithGoogle, loginWithEmail, signupWithEmail, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
