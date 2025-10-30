'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { StarIcon } from '@heroicons/react/20/solid';
import { ClockIcon, MapPinIcon, UserGroupIcon } from '@heroicons/react/24/outline';

type Location = {
  address: string;
  city: string;
  country: string;
  coordinates: {
    lat: number;
    lng: number;
  };
};

type ExperienceCardProps = {
  id: string;
  title: string;
  location: Location | string;
  price?: number;
  rating?: number;
  reviewCount?: number;
  duration?: number;
  maxGroupSize?: number;
  imageUrl?: string;
  category?: string;
  slots?: Array<{
    price?: number;
    availableSeats?: number;
  }>;
};

export function ExperienceCard({
  id,
  title,
  location,
  price,
  rating,
  reviewCount,
  duration,
  maxGroupSize,
  imageUrl,
  category,
  slots = [],
}: ExperienceCardProps) {
  const router = useRouter();
  const firstSlot = slots?.[0] || {};
  
  const handleCardClick = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push(`/experiences/${id}`);
  };

  return (
    <div 
      className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer"
      onClick={handleCardClick}
    >
      <div className="aspect-w-16 aspect-h-9 bg-gray-200 overflow-hidden">
        {imageUrl && (
          <Image
            src={imageUrl}
            alt={title}
            width={400}
            height={300}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
            priority
          />
        )}
        <div className="absolute top-2 right-2 bg-white rounded-full px-2 py-1 text-xs font-medium text-gray-800">
          {category}
        </div>
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
            {title}
          </h3>
          <div className="flex items-center">
            <StarIcon className="h-5 w-5 text-yellow-400" aria-hidden="true" />
            <span className="ml-1 text-sm text-gray-700">
              {(rating || 0).toFixed(1)}
              <span className="text-gray-500"> ({reviewCount || 0})</span>
            </span>
          </div>
        </div>
        
        <div className="mt-2 flex items-center text-sm text-gray-500">
          <MapPinIcon className="flex-shrink-0 mr-1.5 h-4 w-4" />
          <span className="truncate">
            {typeof location === 'string' 
              ? location 
              : `${location.address}, ${location.city}`}
          </span>
        </div>
        
        <div className="mt-2 flex justify-between text-sm text-gray-500">
          <div className="flex items-center">
            <ClockIcon className="flex-shrink-0 mr-1.5 h-4 w-4" />
            <span>{duration || 0} hours</span>
          </div>
          <div className="flex items-center">
            <UserGroupIcon className="flex-shrink-0 mr-1.5 h-4 w-4" />
            <span>Up to {maxGroupSize || firstSlot?.availableSeats || 0} people</span>
          </div>
        </div>
        
        <div className="mt-3">
          <p className="text-base font-semibold text-gray-900">
            ${(firstSlot?.price || price || 0).toFixed(2)}
            <span className="text-sm font-normal text-gray-500"> / person</span>
          </p>
        </div>
      </div>
    </div>
  );
}
