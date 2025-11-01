import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { getSession } from 'next-auth/react';

// Use the backend URL from environment variables or default to localhost:3001
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
  private client: AxiosInstance;
  private authToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  // Add method to set auth token
  public setAuthToken(token: string | null) {
    this.authToken = token;
    if (token) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.client.defaults.headers.common['Authorization'];
    }
  }

  private async getAuthHeader() {
    try {
      // First try to get token from localStorage
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
      
      if (storedToken) {
        console.log('🔑 [getAuthHeader] Using token from localStorage');
        return { 
          Authorization: `Bearer ${storedToken}`,
          'Content-Type': 'application/json'
        };
      }
      
      // Fallback to session if available
      try {
        const session = await getSession();
        if (session?.accessToken) {
          console.log('🔑 [getAuthHeader] Using token from session');
          if (typeof window !== 'undefined') {
            localStorage.setItem('authToken', session.accessToken);
          }
          return { 
            Authorization: `Bearer ${session.accessToken}`,
            'Content-Type': 'application/json'
          };
        }
      } catch (sessionError) {
        console.warn('⚠️ [getAuthHeader] Session check failed:', sessionError);
      }
      
      console.warn('⚠️ [getAuthHeader] No authentication token available');
      return {
        'Content-Type': 'application/json'
      };
    } catch (error) {
      console.error('❌ [getAuthHeader] Error getting auth token:', error);
      return {
        'Content-Type': 'application/json'
      };
    }
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      async (config) => {
        try {
          // Always get a fresh token from localStorage to ensure it's current
          const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null;
          
          // Create headers object
          const headers = {
            ...config.headers,
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          };
          
          // Log request details (redact sensitive info)
          const logInfo: any = {
            url: config.url,
            method: config.method?.toUpperCase(),
            headers: { ...headers }
          };
          
          // Redact full token in logs
          if (logInfo.headers.Authorization) {
            const authHeader = logInfo.headers.Authorization;
            if (typeof authHeader === 'string') {
              logInfo.headers.Authorization = `${authHeader.substring(0, Math.min(25, authHeader.length))}...`;
            }
          }
          
          // Add request data if present
          if (config.data) {
            logInfo.data = typeof config.data === 'string' 
              ? config.data 
              : JSON.parse(JSON.stringify(config.data));
          }
          
          console.log('🌐 [Request]', logInfo);
          
          return {
            ...config,
            headers: headers as any,
            withCredentials: true
          };
          
        } catch (error) {
          console.error('❌ [Request Interceptor] Error:', error);
          return Promise.reject(error);
        }
      },
      (error) => {
        console.error('❌ [Request Interceptor] Error:', error);
        return Promise.reject(error);
      }
    );

    this.client.interceptors.response.use(
      (response) => {
        console.log('✅ [Response Interceptor] Success:', {
          url: response.config.url,
          status: response.status,
          statusText: response.statusText,
          data: response.data,
          headers: response.headers
        });
        return response;
      },
      (error) => {
        const errorInfo = {
          url: error.config?.url,
          method: error.config?.method?.toUpperCase(),
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          headers: error.response?.headers,
          requestHeaders: error.config?.headers
        };
        
        console.error('❌ [Response Interceptor] Error:', errorInfo);

        const isBookingRequest = error.config?.url?.includes('/bookings');
        
        if (error.response?.status === 401) {
          console.warn('⚠️ [Auth] Unauthorized request detected');
          
          if (typeof window !== 'undefined' && !isBookingRequest) {
            const returnUrl = window.location.pathname + window.location.search;
            
            if (!window.location.pathname.startsWith('/login')) {
              sessionStorage.setItem('authError', error.response?.data?.message || 'Session expired');
              sessionStorage.setItem('returnUrl', returnUrl);
              
              console.log('🔀 [Auth] Redirecting to login page');
              setTimeout(() => {
                window.location.href = `/login?returnTo=${encodeURIComponent(returnUrl)}`;
              }, 100);
            }
          }
          
          return Promise.reject({
            ...error,
            message: error.response?.data?.message || 'Authentication failed. Please log in again.',
            status: error.response?.status,
            data: error.response?.data,
            config: {
              ...error.config,
              headers: {
                ...error.config?.headers,
                Authorization: error.config?.headers?.Authorization ? 'Bearer [REDACTED]' : undefined
              }
            }
          });
        }
        
        return Promise.reject(error);
      }
    );
  }

  public async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  public async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  public async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  public async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }
}

export const apiClient = new ApiClient();
