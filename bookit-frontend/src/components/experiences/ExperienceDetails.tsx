'use client';

import { useState } from 'react';
import { StarIcon, MapPinIcon, UserGroupIcon, ClockIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Tab } from '@headlessui/react';
import { format } from 'date-fns';
import { Experience } from '@/lib/api/experiences';
import { BookingForm } from './BookingForm';
import { Fragment } from 'react';

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}

type ExperienceDetailsProps = {
  experience: Experience;
};

export function ExperienceDetails({ experience }: ExperienceDetailsProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedTab, setSelectedTab] = useState(0);
  const [showBookingForm, setShowBookingForm] = useState(false);
  
  // Ensure we have at least one image
  const images = experience.images || [];
  const mainImage = images[selectedImage] || '';
  
  // Ensure arrays are defined
  const requirements = experience.requirements || [];
  const included = experience.included || [];
  const highlights = experience.highlights || [];
  const reviews = experience.reviews || [];
  const slots = experience.slots || [];
  const firstSlot = slots[0] || {};

  const tabs = [
    { name: 'Overview', id: 'overview' },
    { name: 'What\'s included', id: 'included' },
    { name: 'Requirements', id: 'requirements' },
    { name: 'Cancellation', id: 'cancellation' },
    { name: 'Reviews', id: 'reviews' },
  ] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{experience.title || ''}</h1>
        <div className="mt-2 flex items-center">
            <div className="flex items-center">
              <StarIcon className="h-5 w-5 text-yellow-400" />
              <span className="ml-1 text-gray-900">
                {typeof experience.rating === 'number' ? experience.rating.toFixed(1) : '0.0'} ({experience.reviewCount || 0} reviews)
              </span>
            </div>
          <span className="mx-2 text-gray-300">•</span>
          <div className="flex items-center">
            <MapPinIcon className="h-5 w-5 text-gray-400" />
            <span className="ml-1 text-gray-600">
              {typeof experience.location === 'object' 
                ? [experience.location.city, experience.location.country].filter(Boolean).join(', ')
                : experience.location || 'Location not specified'}
            </span>
          </div>
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-3 lg:gap-8">
        {/* Left column - Images */}
        <div className="lg:col-span-2">
          <div className="relative rounded-lg overflow-hidden aspect-w-16 aspect-h-9 bg-gray-100">
            {mainImage ? (
              <img
                src={mainImage}
                alt={experience.title || ''}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400">No image available</span>
              </div>
            )}
            {experience.images?.length > 0 && (
              <div className="absolute bottom-4 left-0 right-0 px-4">
                <div className="flex space-x-2 overflow-x-auto">
                  {experience.images.map((image: string, index: number) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      className={`w-20 h-16 rounded-md overflow-hidden flex-shrink-0 ${
                        selectedImage === index ? 'ring-2 ring-offset-2 ring-indigo-500' : ''
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${experience.title || ''} ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/placeholder-image.jpg';
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Host info */}
          <div className="mt-6 flex items-center">
            <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-2xl font-medium text-gray-500">
                {experience.host?.name ? experience.host.name.charAt(0).toUpperCase() : 'H'}
              </span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">
                Hosted by {experience.host?.name || 'Host'}
              </h3>
              {experience.host?.isSuperhost && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  Superhost
                </span>
              )}
              <p className="text-sm text-gray-500">
                {experience.host?.responseRate || 0}% response rate • {experience.host?.responseTime || 'within 24 hours'} response time
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-8">
            <Tab.Group selectedIndex={selectedTab} onChange={setSelectedTab}>
              <Tab.List className="flex space-x-8 border-b border-gray-200">
                {tabs.map((tab) => (
                  <Tab
                    key={tab.id}
                    className={({ selected }) =>
                      classNames(
                        selected
                          ? 'border-indigo-500 text-indigo-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
                        'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
                      )
                    }
                  >
                    {tab.name}
                  </Tab>
                ))}
              </Tab.List>
              <Tab.Panels className="mt-6">
                <Tab.Panel className="space-y-6">
                  <h3 className="text-lg font-medium text-gray-900">About this experience</h3>
                  <p className="text-gray-700">{experience.description}</p>
                  
                  <div className="mt-8">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Highlights</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {highlights.map((highlight: string, index: number) => (
                        <div key={index} className="flex">
                          <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                          <span className="text-gray-700">{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Tab.Panel>

                <Tab.Panel>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">What included</h3>
                  <ul className="space-y-3">
                    {included.map((item: string, index: number) => (
                      <li key={index} className="flex items-start">
                        <CheckIcon className="h-5 w-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </Tab.Panel>

                <Tab.Panel>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Requirements</h3>
                  <ul className="space-y-3">
                    {requirements.map((requirement: string, index: number) => (
                      <li key={index} className="flex">
                        <XMarkIcon className="h-5 w-5 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{requirement}</span>
                      </li>
                    ))}
                  </ul>
                </Tab.Panel>

                <Tab.Panel>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Cancellation policy</h3>
                </Tab.Panel>
                <Tab.Panel>
                  <h3 className="text-lg font-medium text-gray-900 mb-6">Reviews</h3>
                  <div className="space-y-8">
                    {experience.reviews?.length ? (
                      experience.reviews.map((review: {
                        _id: string;
                        user: {
                          name: string;
                          avatar: string;
                          location: string;
                        };
                        rating: number;
                        comment: string;
                        date: string;
                      }) => (
                        <div key={review._id} className="border-b border-gray-200 pb-6">
                          <div className="flex items-center">
                            <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center">
                              <span className="text-lg font-medium text-gray-500">
                                {review.user?.name ? review.user.name.charAt(0).toUpperCase() : 'U'}
                              </span>
                            </div>
                            <div className="ml-4">
                              <h4 className="text-sm font-medium text-gray-900">
                                {review.user?.name || 'Anonymous'}
                              </h4>
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((rating) => (
                                  <StarIcon
                                    key={rating}
                                    className={classNames(
                                      (review.rating || 0) >= rating ? 'text-yellow-400' : 'text-gray-300',
                                      'h-5 w-5 flex-shrink-0'
                                    )}
                                    aria-hidden="true"
                                  />
                                ))}
                                <span className="ml-2 text-sm text-gray-500">
                                  {review.date ? format(new Date(review.date), 'MMMM d, yyyy') : ''}
                                </span>
                              </div>
                            </div>
                          </div>
                          {review.comment && (
                            <p className="mt-4 text-gray-600">{review.comment}</p>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500">No reviews yet</p>
                    )}
                  </div>
                </Tab.Panel>
              </Tab.Panels>
            </Tab.Group>
          </div>
        </div>

        <div className="mt-8 lg:mt-0">
          <div className="bg-white shadow rounded-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  ${typeof firstSlot.price === 'number' ? firstSlot.price.toFixed(2) : '0.00'}
                </p>
                <p className="text-sm text-gray-500">per person</p>
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <StarIcon className="h-5 w-5 text-yellow-400" />
                <span className="ml-1">
                  {typeof experience.rating === 'number' ? experience.rating.toFixed(1) : '0.0'}
                </span>
                <span className="ml-1">
                  ({typeof experience.reviewCount === 'number' ? experience.reviewCount : 0} reviews)
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center">
                <ClockIcon className="h-5 w-5 text-gray-400 mr-2" />
                <span className="text-sm text-gray-700">
                  {typeof experience.duration === 'number' ? `${experience.duration} hours` : 'Duration not specified'}
                </span>
              </div>
              <div className="flex items-center">
                <UserGroupIcon className="h-5 w-5 text-gray-400 mr-2" />
                <span className="text-sm text-gray-700">
                  {typeof firstSlot.availableSeats === 'number' 
                    ? `Up to ${firstSlot.availableSeats} people` 
                    : 'Group size not specified'}
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowBookingForm(true)}
              className="mt-6 w-full bg-indigo-600 border border-transparent rounded-md py-3 px-4 flex items-center justify-center text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Check availability
            </button>
          </div>

          {showBookingForm && (
            <div className="mt-6">
              <BookingForm 
                experience={experience} 
                onClose={() => setShowBookingForm(false)} 
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
