import React from "react";

import { HorizontalScroller } from "@/primitives/horizontal-scroller";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

import { MarketingsSkeleton } from "./marketings-skeleton";

interface MarketingItem {
  id: string;
  image: string;
  title: string;
  url: string;
}

export const Marketings: React.FC<{ marketings?: MarketingItem[]; isLoading: boolean }> = ({
  marketings,
  isLoading,
}) => {
  if (isLoading || !marketings) return <MarketingsSkeleton />;

  return (
    <HorizontalScroller<MarketingItem>
      items={marketings ?? []}
      renderItem={({ item, isSnapPoint }) => (
        <li
          key={item.id}
          className={cn(
            "flex h-[28svh] w-full flex-shrink-0 items-center justify-center rounded-2xl px-4",
            isSnapPoint && "snap-start",
          )}
        >
          <img alt="" className="h-full w-full rounded-2xl object-fill object-center" src={getImageUrl(item.image)} />
        </li>
      )}
      showDots={marketings ? marketings.length > 1 : false}
    />
  );
};
