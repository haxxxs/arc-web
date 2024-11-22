import { Skeleton } from "@/primitives/skeleton";

export const DetailSkeleton = () => (
  <div className="pb-4">
    <div className="flex w-full gap-3">
      <Skeleton className="h-24 w-24 rounded-[20px]" />
      <div className="flex grow flex-col gap-1">
        <Skeleton size="title-1" />
        <Skeleton className="w-full" size="subhead" />
        <Skeleton className="w-1/2" size="subhead" />
        <div className="mt-1 flex items-center justify-between gap-2">
          <Skeleton className="h-[30px] w-16" />
          <Skeleton className="h-[30px] w-24" />
        </div>
      </div>
    </div>

    <Skeleton className="mt-6" size="title-2" />

    <Skeleton className="mt-2 h-20 w-full" rounded="2xl" />

    <Skeleton className="mt-2 h-12 w-full" rounded="2xl" />

    <Skeleton className="mt-6" size="title-2" />

    <Skeleton className="mt-2 h-24 w-full" rounded="2xl" />

    <Skeleton className="mt-6" size="title-2" />
    <Skeleton className="mt-2 h-12 w-full" rounded="2xl" />
    <Skeleton className="mt-2 h-12 w-full" rounded="2xl" />
    <Skeleton className="mt-2 h-12 w-full" rounded="2xl" />
    <Skeleton className="mt-2 h-12 w-full" rounded="2xl" />
    <Skeleton className="mt-2 h-12 w-full" rounded="2xl" />
  </div>
);
