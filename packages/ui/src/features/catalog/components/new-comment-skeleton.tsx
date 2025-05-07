import { Skeleton } from "@/primitives/skeleton";

export const NewCommentSkeleton = () => (
  <div className="bg-background fixed inset-0 z-50 flex flex-col px-4 py-4">
    <div className="flex flex-1 flex-col gap-6 pb-20">
      <Skeleton className="h-8 w-40" />

      <div className="flex items-center gap-3 px-0">
        <Skeleton className="h-14 w-14 rounded-xl" />
        <div className="flex flex-col gap-1">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>

      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-16 w-full rounded-2xl" />

    </div>
  </div>
);
