import { memo } from "react";

import { Skeleton } from "@/primitives/skeleton";

export const SwapInfoSkeleton: React.FC = memo(() => (
  <div className="text-text-secondary flex items-center justify-between py-3 text-base">
    <div className="flex items-center justify-start gap-1">
      <Skeleton className="w-14" size="base" />
      <Skeleton className="h-4 w-4 rounded-full" />
    </div>
    <div>
      <Skeleton className="w-14" size="base" />
    </div>
  </div>
));

SwapInfoSkeleton.displayName = "SwapInfoSkeleton";
