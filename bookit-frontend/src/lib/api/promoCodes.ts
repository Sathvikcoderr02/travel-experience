import { apiClient } from './client';

export interface PromoCodeValidationResponse {
  isValid: boolean;
  code: string;
  discountAmount: number;
  finalAmount: number;
  message?: string;
  promoCode?: {
    code: string;
    type: 'percentage' | 'fixed_amount';
    value: number;
    description: string;
    maxDiscountAmount?: number;
  };
}

export const validatePromoCode = async (code: string, amount: number, experienceId?: string): Promise<PromoCodeValidationResponse> => {
  try {
    const response = await apiClient.post<{ data: PromoCodeValidationResponse }>('/promo-codes/validate', {
      code: code.toUpperCase(),
      orderAmount: amount,
      experienceId,
    });
    return response.data;
  } catch (error: any) {
    if (error.response?.data) {
      throw new Error(error.response.data.message || 'Failed to validate promo code');
    }
    throw new Error('Network error. Please try again.');
  }
};

export interface PromoCode {
  code: string;
  description: string;
  type: 'percentage' | 'fixed_amount';
  value: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  validUntil: string;
}

export const getActivePromoCodes = async (): Promise<PromoCode[]> => {
  try {
    const response = await apiClient.get<PromoCode[]>('/promo-codes/active');
    return response;
  } catch (error) {
    console.error('Error fetching active promo codes:', error);
    return [];
  }
};
