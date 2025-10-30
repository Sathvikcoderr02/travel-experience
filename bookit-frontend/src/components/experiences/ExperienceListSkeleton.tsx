export function ExperienceListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4">
        <div className="flex-1">
          <div className="h-12 bg-gray-200 rounded-md animate-pulse"></div>
        </div>
        <div className="flex space-x-4">
          <div className="w-40 h-12 bg-gray-200 rounded-md animate-pulse"></div>
          <div className="w-40 h-12 bg-gray-200 rounded-md animate-pulse"></div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="h-48 bg-gray-200 animate-pulse"></div>
            <div className="p-4">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="flex justify-center mt-8">
        <div className="h-12 w-1/2 bg-gray-200 rounded-md animate-pulse"></div>
      </div>
    </div>
  );
}
