import { Skeleton } from "@/primitives/skeleton";

export const BankMainSkeleton = () => (
  <div>
    <Skeleton className="mb-3 h-[210px] w-full" rounded="2xl" />
    <div className="mb-3 flex gap-3">
      <Skeleton className="h-[112px] grow" rounded="2xl" />
      <Skeleton className="h-[112px] grow" rounded="2xl" />
    </div>
    <div className="mb-3 flex gap-3">
      <Skeleton className="h-[192px] grow" rounded="2xl" />
      <Skeleton className="h-[192px] grow" rounded="2xl" />
    </div>

    <Skeleton className="mb-3 h-20 w-full" rounded="2xl" />
  </div>
);
