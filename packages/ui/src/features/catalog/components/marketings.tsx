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

interface MarketingsProps {
  marketings?: MarketingItem[];
  isLoading: boolean;
  onAdClick?: (url: string) => void;
}

export const Marketings: React.FC<MarketingsProps> = ({ marketings, isLoading, onAdClick }) => {
  if (isLoading || !marketings) return <MarketingsSkeleton />;

  return (
    <HorizontalScroller<MarketingItem>
      items={marketings ?? []}
      renderItem={({ item, isSnapPoint }) => (
        <button
          key={item.id}
          className={cn(
            "flex h-[25svh] min-h-[200px] w-full flex-shrink-0 items-center justify-center rounded-2xl px-4 outline-none",
            isSnapPoint && "snap-start",
          )}
          type="button"
          onClick={() => {
            onAdClick?.(item.url);
          }}
        >
          <img
            alt={item.title}
            className="h-full w-full rounded-2xl object-cover object-center"
            src={getImageUrl(item.image)}
          />
        </button>
      )}
      showDots={marketings ? marketings.length > 1 : false}
    />
  );
};
