export function ExperienceCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="bg-gray-200 rounded-lg overflow-hidden aspect-w-16 aspect-h-9" />
      <div className="mt-3 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
      </div>
      <div className="mt-2 flex items-center">
        <div className="h-4 w-4 bg-gray-200 rounded-full mr-1" />
        <div className="h-3 bg-gray-200 rounded w-16" />
      </div>
      <div className="mt-2 h-4 bg-gray-200 rounded w-20" />
    </div>
  );
}
