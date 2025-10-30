'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExperienceCard } from './ExperienceCard';
import { ExperienceCardSkeleton } from './ExperienceCardSkeleton';
import { apiClient } from '@/lib/api/client';

type Experience = {
  _id: string;
  title: string;
  location: {
    address: string;
    city: string;
    country: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  price?: number;
  rating: number;
  reviews: any[];
  duration: number;
  maxGroupSize?: number;
  images: string[];
  category: string;
  slots?: Array<{
    price?: number;
    availableSeats?: number;
    startTime?: string;
    endTime?: string;
    date?: string;
  }>;
};

// The backend returns a direct array of experiences

export function FeaturedExperiences() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        setLoading(true);
        console.log('Fetching experiences from API...');
        
        // First, try without any filters to see what we get
        const url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/experiences?limit=6`;
        console.log('API URL:', url);
        
        // First, try without filters
        const response = await apiClient.get<Experience[]>('/experiences', {
          params: {
            limit: 6
          }
        });
        
        console.log('API Response (unfiltered):', response);
        
        // If no results, try with a lower rating threshold
        let experiences = response;
        if (Array.isArray(experiences) && experiences.length === 0) {
          console.log('No experiences found, trying with lower rating threshold...');
          const filteredResponse = await apiClient.get<Experience[]>('/experiences', {
            params: {
              limit: 6,
              rating: 0 // Try with any rating
            }
          });
          console.log('API Response (with rating=0):', filteredResponse);
          experiences = filteredResponse;
        }
        setExperiences(Array.isArray(experiences) ? experiences : []);
      } catch (error: any) {
        console.error('Error fetching experiences:', error);
        
        // Log more details about the error
        if (error.response) {
          console.error('Error response data:', error.response.data);
          console.error('Error status:', error.response.status);
          console.error('Error headers:', error.response.headers);
        } else if (error.request) {
          console.error('No response received:', error.request);
        } else {
          console.error('Error message:', error.message);
        }
        
        const errorMessage = error.response?.data?.message || error.message || 'An unknown error occurred';
        setError(`Failed to load experiences: ${errorMessage}. Please make sure the backend server is running on port 3001.`);
      } finally {
        setLoading(false);
      }
    };

    fetchExperiences();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Featured Experiences</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <ExperienceCardSkeleton key={`skeleton-${i}`} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <p className="text-red-500">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Featured Experiences</h2>
        <Link href="/experiences" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
          View all experiences <span aria-hidden="true">→</span>
        </Link>
      </div>
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.isArray(experiences) && experiences.map((experience) => {
          if (!experience || !experience._id) return null;
          
          return (
            <ExperienceCard
              key={experience._id}
              id={experience._id}
              title={experience.title}
              location={experience.location}
              price={experience.slots?.[0]?.price || experience.price || 0}
              rating={experience.rating || 0}
              reviewCount={experience.reviews?.length || 0}
              duration={experience.duration}
              maxGroupSize={experience.slots?.[0]?.availableSeats || experience.maxGroupSize || 0}
              imageUrl={experience.images?.[0] || ''}
              category={experience.category}
              slots={experience.slots}
            />
          );
        })}
      </div>
    </div>
  );
}
