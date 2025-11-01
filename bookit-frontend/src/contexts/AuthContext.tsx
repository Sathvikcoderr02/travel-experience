'use client';

import { createContext, useContext, ReactNode, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { login as loginService, logout as logoutService, getCurrentUser, register as registerService, AuthResponse, RegisterData as RegisterDataType, LoginCredentials as LoginCredentialsType, User } from '@/lib/api/auth';
import { apiClient } from '@/lib/api/client';

// User type is now imported from auth.ts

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
      user: data.user ? { id: data.user._id, email: data.user.email } : null
    });
    
    // Create a normalized user object with both _id and id for backward compatibility
    const normalizedUser = {
      ...data.user,
      id: data.user._id // Ensure id is always set from _id
    };
    
    // Store tokens and user data in localStorage
    localStorage.setItem('authToken', data.accessToken); // Using consistent key
    localStorage.setItem('refreshToken', data.refreshToken);
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    
    // Set the authorization header for future requests
    if (apiClient) {
      // Use the public API to set the auth token
      apiClient.setAuthToken(data.accessToken);
    }
    
    // Update the user state
    setUser(data.user);
    
    console.log('Auth data set successfully');
  }, []);

  const clearAuthData = useCallback(() => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    if (apiClient) {
      apiClient.setAuthToken(null);
    }
    setUser(null);
  }, [apiClient]);

  const loadUser = useCallback(async () => {
    console.log('loadUser called');
    const storedToken = localStorage.getItem('authToken');
    const refreshToken = localStorage.getItem('refreshToken');
    console.log('Auth - Stored Token:', storedToken || 'No token found');
    console.log('Auth - Refresh Token:', refreshToken || 'No refresh token');
    
    setIsLoading(true);
    
    try {
      // First check if we have a user in localStorage
      const storedUser = localStorage.getItem('user');
      console.log('Auth - Stored User:', storedUser ? 'User data exists' : 'No user data');
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          // Basic validation of stored user data
          if (parsedUser && (parsedUser.id || parsedUser._id) && parsedUser.email) {
            console.log('Using stored user data');
            // Ensure we have both _id and id for backward compatibility
            const validUser = {
              ...parsedUser,
              _id: parsedUser._id || parsedUser.id,
              id: parsedUser.id || parsedUser._id
            };
            setUser(validUser);
            return; // Exit early if we have valid stored user
          }
        } catch (e) {
          console.warn('Failed to parse stored user data', e);
        }
      }

      // If no valid stored user, try to get fresh data from API
      console.log('Fetching current user from API...');
      const userData = await getCurrentUser();
      
      if (userData && (userData._id || userData.id) && userData.email) {
        console.log('User authenticated, updating state');
        // Ensure we have both _id and id for backward compatibility
        const validUser: User = {
          ...userData,
          _id: userData._id || userData.id!,
          id: userData.id || userData._id
        };
        
        setUser(validUser);
        localStorage.setItem('user', JSON.stringify(validUser));
      } else {
        console.log('No valid session found, clearing auth data');
        clearAuthData();
      }
    } catch (error) {
      console.error('Error in loadUser:', error);
      clearAuthData();
    } finally {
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
      const response = await loginService(credentials);
      
      if (!response || !response.accessToken || !response.user) {
        throw new Error('Invalid response from server');
      }
      
      const { accessToken, refreshToken, user } = response;
      
      // Validate required user fields
      if (!user._id || !user.email) {
        throw new Error('Invalid user data received from server');
      }
      
      // Create a properly formatted user object with both _id and id
      const userData: User = {
        ...user,
        id: user._id // Ensure id is set from _id for backward compatibility
      };
      
      console.log('Login successful, setting user data');
      console.log('Access Token:', accessToken);
      console.log('Refresh Token:', refreshToken);
      console.log('User Info:', {
        id: user._id,
        email: user.email,
        name: user.name
      });
      
      // Store tokens and user data
      localStorage.setItem('authToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(userData));
      
      // Set the authorization header for future requests
      if (apiClient) {
        apiClient.setAuthToken(accessToken);
      }
      
      // Update the user state and wait for it to complete
      await new Promise<void>((resolve) => {
        setUser(userData);
        // Small delay to ensure state is updated
        setTimeout(resolve, 100);
      });
      
      console.log('User state updated, redirecting to:', redirectTo);
      
      // Use window.location for a full page reload to ensure all auth state is properly set
      window.location.href = redirectTo;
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
      const { confirmPassword, ...formData } = registerData;
      const response = await registerService(formData);
      console.log('Registration response:', response);
      
      // The server returns user data directly, not wrapped in a 'user' object
      const userResponse = response as unknown as User & { accessToken?: string; refreshToken?: string };
      
      if (!userResponse) {
        throw new Error('No user data received from server');
      }

      // Create the auth data structure expected by the frontend
      const authData: AuthResponse = {
        user: {
          _id: userResponse._id || '',
          id: userResponse.id || '',
          name: userResponse.name,
          email: userResponse.email,
          role: userResponse.role || 'user',
          isEmailVerified: userResponse.isEmailVerified || false,
          emailVerificationToken: userResponse.emailVerificationToken || null,
          passwordResetToken: userResponse.passwordResetToken || null,
          passwordResetExpires: userResponse.passwordResetExpires || null,
          createdAt: userResponse.createdAt || new Date().toISOString(),
          updatedAt: userResponse.updatedAt || new Date().toISOString()
        },
        accessToken: userResponse.accessToken || '',
        refreshToken: userResponse.refreshToken || ''
      };
      
      // Set auth data and update user state
      setAuthData(authData);
      setUser(authData.user);
      
      // Redirect to home page after successful registration
      router.push('/');
      
      return authData;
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
