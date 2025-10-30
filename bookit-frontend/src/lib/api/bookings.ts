import { apiClient } from './client';

export type BookingRequest = {
  experienceId: string;
  slotId: string;
  attendees: number;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  specialRequests?: string;
  promoCode?: string;
  amount: number;
};

export type BookingResponse = {
  success: boolean;
  bookingId: string;
  paymentIntent: string;
};


export const bookExperience = async (bookingData: BookingRequest): Promise<BookingResponse> => {
  try {
    const response = await apiClient.post<BookingResponse>('/bookings', bookingData);
    
    // If the response is already in the correct BookingResponse shape
    if (response && 'success' in response && 'bookingId' in response && 'paymentIntent' in response) {
      return response as BookingResponse;
    }
    
    // If the response is wrapped in a data property
    if (response && typeof response === 'object' && 'data' in response) {
      const { data } = response as { data: BookingResponse };
      if (data.success !== undefined && data.bookingId && data.paymentIntent) {
        return data;
      }
    }
    
    throw new Error('Invalid response format from server');
  } catch (error) {
    console.error('Booking failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    throw new Error(`Failed to book experience: ${errorMessage}`);
  }
};
