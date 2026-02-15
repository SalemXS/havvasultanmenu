export default function LoadingSkeleton() {
    return (
        <div className="animate-pulse">
            {/* Day Navigation Skeleton */}
            <div className="flex items-center justify-center gap-4 mb-6">
                <div className="skeleton w-10 h-10 rounded-full" />
                <div className="skeleton h-8 w-40 rounded-lg" />
                <div className="skeleton w-10 h-10 rounded-full" />
            </div>

            {/* Week Bar Skeleton */}
            <div className="flex justify-center gap-2 mb-8">
                {[...Array(7)].map((_, i) => (
                    <div key={i} className="skeleton w-12 h-12 rounded-xl" />
                ))}
            </div>

            {/* Cards Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                        <div className="skeleton h-48 w-full" />
                        <div className="p-4 space-y-2">
                            <div className="skeleton h-5 w-3/4 rounded" />
                            <div className="skeleton h-3 w-full rounded" />
                            <div className="skeleton h-3 w-2/3 rounded" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
