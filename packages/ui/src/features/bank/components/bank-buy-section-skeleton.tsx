import { memo } from "react";

import { Skeleton } from "@/primitives/skeleton";

export const BankBuySectionSkeleton: React.FC = memo(() => (
  <div className="my-4 flex flex-col gap-3">
    <div className="text-headline flex flex-row justify-between pt-3 font-medium">
      <Skeleton className="w-20" size="headline" />
      <Skeleton className="w-20" size="headline" />
    </div>

    <div className="text-headline flex flex-row justify-between">
      <div className="flex items-center gap-2 rounded-2xl bg-[#35A0E51F] px-3 py-2">
        <Skeleton className="h-6 w-6 rounded-full" />
        <Skeleton className="w-14" size="headline" />
      </div>
    </div>

    <div className="text-headline flex flex-row justify-between">
      <div className="flex w-full flex-row items-end justify-between gap-2">
        <Skeleton className="h-[30px] w-20 rounded-xl" />
        <Skeleton className="w-20" size="headline" />
      </div>
    </div>
  </div>
));

BankBuySectionSkeleton.displayName = "BankBuySectionSkeleton";
