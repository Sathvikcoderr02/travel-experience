import { apiClient } from './client';

export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type User = {
  _id: string;
  id?: string; // For backward compatibility
  name: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
  emailVerificationToken?: string | null;
  passwordResetToken?: string | null;
  passwordResetExpires?: Date | null | string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  __v?: number;
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: User;
};

export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
  return response;
};

export const register = async (userData: Omit<RegisterData, 'confirmPassword'>): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/register', userData);
  return response;
};

export const logout = async (): Promise<void> => {
  try {
    await apiClient.post('/auth/logout');
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    // Clear local storage on logout
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
};

export const getCurrentUser = async (): Promise<AuthResponse['user'] | null> => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      console.log('No refresh token found');
      return null;
    }
    
    // Try to refresh the token to validate the session
    const response = await apiClient.post<AuthResponse>('/auth/refresh-token', {
      refreshToken
    });
    
    // Update the tokens in localStorage
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    
    // Store user data in localStorage for quick access
    localStorage.setItem('user', JSON.stringify(response.user));
    
    return response.user;
  } catch (error) {
    console.error('Error refreshing token:', error);
    // Clear auth data if refresh fails
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    return null;
  }
};
