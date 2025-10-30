import { apiClient } from './client';

export type Experience = {
  _id: string;
  title: string;
  description: string;
  location: string;
  price: number;
  rating: number;
  reviewCount: number;
  duration: number;
  maxGroupSize: number;
  images: string[];
  category: string;
  host: {
    _id: string;
    name: string;
    avatar: string;
    responseRate: number;
    responseTime: string;
    isSuperhost: boolean;
  };
  highlights: string[];
  included: string[];
  requirements: string[];
  cancellationPolicy: string;
  availableSlots: Array<{
    date: string;
    startTime: string;
    endTime: string;
    availableSpots: number;
    id: string;
  }>;
  reviews: Array<{
    _id: string;
    user: {
      name: string;
      avatar: string;
      location: string;
    };
    rating: number;
    comment: string;
    date: string;
  }>;
};

type BookingRequest = {
  experienceId: string;
  slotId: string;
  attendees: number;
  specialRequests?: string;
  promoCode?: string;
};

export const getExperienceById = async (id: string): Promise<Experience | null> => {

  try {
    // First, get all experiences to find the one with the matching ID
    const response = await apiClient.get<Experience[]>('/experiences');
    if (Array.isArray(response)) {
      const experience = response.find(exp => exp._id === id);
      if (experience) {
        return experience;
      }
    }
    console.error('Experience not found with ID:', id);
    return null;
  } catch (error) {
    console.error('Error fetching experience:', error);
    return null;
  }
};

export const bookExperience = async (bookingData: BookingRequest) => {
  try {
    // In a real app, this would be an API call
    // return await apiClient.post('/bookings', bookingData);
    
    // Mock response for development
    return {
      success: true,
      bookingId: 'booking_' + Math.random().toString(36).substr(2, 9),
      paymentIntent: 'pi_' + Math.random().toString(36).substr(2, 24),
      bookingData, // Include the booking data in the response
    };
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
};
