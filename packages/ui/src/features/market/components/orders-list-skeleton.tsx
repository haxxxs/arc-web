import { Skeleton } from "@/primitives/skeleton";

const SKELETON_COUNT = 5;

export const OrdersListSkeleton = () => (
  <div>
    {Array.from({ length: SKELETON_COUNT }).map((_, idx) => (
      // eslint-disable-next-line react/no-array-index-key
      <div key={idx} className="bg-background-secondary mb-3 rounded-2xl">
        <div className="flex items-center gap-3 border-b border-b-black/5 px-4 py-3 dark:border-b-white/5">
          <div className="relative h-[54px] w-[54px]">
            <Skeleton className="h-12 w-12" rounded="full" />
            <Skeleton
              className="border-background-secondary absolute bottom-0 right-0 h-5 w-5 border-2 border-solid"
              rounded="full"
            />
          </div>
          <div className="flex grow flex-col gap-1">
            <Skeleton className="h-5 w-16" rounded="md" size="base" />
            <Skeleton className="h-5 w-16" rounded="md" size="base" />
          </div>
          <Skeleton className="h-7 w-14" rounded="2xl" />
        </div>
        <div className="flex flex-col gap-1 px-4 py-3 text-base">
          <div className="flex items-center gap-2">
            <div className="w-32">
              <Skeleton className="h-4 w-14" rounded="md" />
            </div>
            <Skeleton className="h-4 w-16" rounded="md" />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-32">
              <Skeleton className="h-4 w-14" rounded="md" />
            </div>
            <Skeleton className="h-4 w-16" rounded="md" />
          </div>
        </div>
      </div>
    ))}
  </div>
);
