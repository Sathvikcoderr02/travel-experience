'use client';

import { createContext, useContext, ReactNode, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { login as loginService, logout as logoutService, getCurrentUser, register as registerService, AuthResponse, RegisterData as RegisterDataType, LoginCredentials as LoginCredentialsType } from '@/lib/api/auth';
import { apiClient } from '@/lib/api/client';

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type LoginCredentials = {
  email: string;
  password: string;
};

type RegisterData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (credentials: LoginCredentialsType, redirectTo?: string) => Promise<void>;
  register: (data: RegisterDataType) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const setAuthData = useCallback((data: { accessToken: string; refreshToken: string; user: User }) => {
    console.log('Setting auth data:', {
      hasAccessToken: !!data.accessToken,
      hasRefreshToken: !!data.refreshToken,
      user: data.user ? { id: data.user.id, email: data.user.email } : null
    });
    
    // Store tokens and user data in localStorage
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    // Also set the default Authorization header for future requests
    if (data.accessToken) {
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
    }
    
    // Update the user state
    setUser(data.user);
    
    console.log('Auth data set successfully');
  }, []);

  const clearAuthData = useCallback(() => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  const loadUser = useCallback(async () => {
    console.log('loadUser called');
    setIsLoading(true);
    
    try {
      // Try to get the current user using the refresh token
      console.log('Fetching current user...');
      const userData = await getCurrentUser();
      console.log('User data from API:', userData);
      
      if (userData) {
        console.log('User authenticated, updating state');
        setUser(userData);
        // Store user data in localStorage for quick access
        localStorage.setItem('user', JSON.stringify(userData));
      } else {
        console.log('No valid session found, clearing auth data');
        clearAuthData();
      }
    } catch (error) {
      console.error('Error in loadUser:', error);
      clearAuthData();
    } finally {
      console.log('Finished loading user');
      setIsLoading(false);
    }
  }, [clearAuthData]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials: LoginCredentials, redirectTo = '/experience') => {
    console.log('Login started with credentials:', { ...credentials, password: '***' });
    setIsLoading(true);
    setError('');
    
    try {
      // Call the login service
      console.log('Calling login service...');
      const data = await loginService(credentials);
      console.log('Login successful, received data:', data);
      
      // Store tokens and user data in localStorage
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      
      // Set the user in the context and localStorage
      const userData = {
        id: data.user._id || data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role
      };
      
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      // Set the authorization header for future requests
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
      
      // Redirect to the specified page
      console.log('Redirecting to:', redirectTo);
      router.push(redirectTo);
      router.refresh(); // Ensure the page is refreshed to update the UI
    } catch (error: any) {
      console.error('Login failed:', error);
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        errorMessage = error.response.data?.message || errorMessage;
      } else if (error.request) {
        // The request was made but no response was received
        errorMessage = 'No response from server. Please check your connection.';
      }
      
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (registerData: RegisterData): Promise<AuthResponse> => {
    setIsLoading(true);
    setError('');
    
    try {
      // Remove confirmPassword before sending to the server
      const { confirmPassword, ...userData } = registerData;
      const data = await registerService(userData);
      
      // Set auth data and update user state
      setAuthData(data);
      setUser(data.user);
      
      // Redirect to home page after successful registration
      router.push('/');
      
      return data;
    } catch (error: any) {
      console.error('Registration failed:', error);
      let errorMessage = 'Registration failed. Please try again.';
      
      if (error.response) {
        errorMessage = error.response.data?.message || errorMessage;
      } else if (error.request) {
        errorMessage = 'No response from server. Please check your connection.';
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await logoutService();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearAuthData();
      router.push('/login');
    }
  };

  const refreshUser = async () => {
    await loadUser();
  };

  const clearError = () => setError(null);

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    register,
    logout,
    refreshUser,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
