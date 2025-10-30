'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { ExperienceCard } from './ExperienceCard';
import { SearchBar } from '@/components/common/SearchBar';
import { FilterSelect } from '@/components/common/FilterSelect';
import { SortSelect } from '@/components/common/SortSelect';
import { Pagination } from '../common/Pagination';
import { apiClient } from '@/lib/api/client';

interface ApiResponse {
  data: Experience[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const ITEMS_PER_PAGE = 12;

interface Experience {
  _id: string;
  title: string;
  description: string;
  images: string[];
  highlights: string[];
  included: string[];
  toBring: string[];
  location: {
    address: string;
    city: string;
    country: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  availableDates: string[];
  slots: Array<{
    startTime: string;
    endTime: string;
    availableSeats: number;
    price: number;
    date: string;
  }>;
  rating: number;
  reviews: any[];
  duration: number;
  category: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export function ExperienceList({
  query: initialQuery = '',
  category: initialCategory = '',
  sort: initialSort = 'newest',
  currentPage = 1,
}: {
  query?: string;
  category?: string;
  sort?: string;
  currentPage?: number;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [sortOption, setSortOption] = useState(initialSort);

  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const params = new URLSearchParams();
        if (searchQuery) params.append('search', searchQuery);
        if (categoryFilter) params.append('category', categoryFilter);
        params.append('sort', sortOption);
        params.append('page', currentPage.toString());
        
        const response = await apiClient.get<Experience[]>(`/experiences?${params.toString()}`);
        
        // The API returns an array of experiences directly (not wrapped in a data property)
        if (Array.isArray(response)) {
          setExperiences(response);
          // Since we don't have pagination info from the API, we'll assume all results fit on one page
          // If you need pagination, the backend should return total count and page info
          setTotalPages(1);
        } else {
          console.warn('Unexpected API response format:', response);
          setExperiences([]);
          setTotalPages(1);
        }
      } catch (error) {
        console.error('Error fetching experiences:', error);
        setError('Failed to load experiences. Please try again later.');
        setExperiences([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchExperiences();
  }, [searchQuery, categoryFilter, sortOption, currentPage]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const params = new URLSearchParams(searchParams.toString());
    params.set('query', query);
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleCategoryChange = (category: string) => {
    setCategoryFilter(category);
    const params = new URLSearchParams(searchParams.toString());
    if (category) {
      params.set('category', category);
    } else {
      params.delete('category');
    }
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSortChange = (sort: string) => {
    setSortOption(sort);
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', sort);
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-4 rounded-md">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading experiences</h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    { value: 'Adventure', label: 'Adventure' },
    { value: 'Food & Drink', label: 'Food & Drink' },
    { value: 'Cooking', label: 'Cooking' },
    { value: 'Sailing', label: 'Sailing' },
    { value: 'Yoga', label: 'Yoga' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Top Rated' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="w-full">
            <SearchBar
              placeholder="Search experiences..."
              onSearch={handleSearch}
              initialValue={searchQuery}
              className="w-full"
            />
          </div>
        </div>
        <div className="flex gap-4">
          <FilterSelect
            value={categoryFilter}
            onChange={handleCategoryChange}
            options={categoryOptions}
          />
          <SortSelect
            value={sortOption}
            onChange={handleSortChange}
            options={sortOptions}
          />
        </div>
      </div>

      {experiences.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900">No experiences found</h3>
          <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {experiences.map((experience) => {
              const price = experience.slots?.[0]?.price || 0;
              return (
                <ExperienceCard
                  key={experience._id}
                  id={experience._id}
                  title={experience.title}
                  location={experience.location}
                  price={price}
                  rating={experience.rating}
                  reviewCount={experience.reviews?.length || 0}
                  duration={experience.duration}
                  maxGroupSize={experience.slots?.[0]?.availableSeats || 0}
                  imageUrl={experience.images?.[0] || ''}
                  category={experience.category}
                />
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
