import { Suspense } from 'react';
import { ExperienceList } from '@/components/experiences/ExperienceList';
import { ExperienceListSkeleton } from '@/components/experiences/ExperienceListSkeleton';

export default function ExperiencesPage({
  searchParams,
}: {
  searchParams?: {
    query?: string;
    category?: string;
    sort?: string;
    page?: string;
  };
}) {
  const query = searchParams?.query || '';
  const category = searchParams?.category || '';
  const sort = searchParams?.sort || 'newest';
  const currentPage = Number(searchParams?.page) || 1;

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">All Experiences</h1>
          <p className="mt-2 text-gray-600">Discover amazing experiences around the world</p>
        </div>
        
        <Suspense fallback={<ExperienceListSkeleton />}>
          <ExperienceList 
            query={query}
            category={category}
            sort={sort}
            currentPage={currentPage}
          />
        </Suspense>
      </main>
    </div>
  );
}
