import React from "react";

import { HorizontalScroller } from "@/primitives/horizontal-scroller";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

interface MarketingItem {
  id: string;
  image: string;
  title: string;
  url: string;
}

export const Marketings: React.FC<{ marketings?: MarketingItem[] }> = ({ marketings }) =>
  marketings ? (
    <HorizontalScroller<MarketingItem>
      items={marketings}
      renderItem={({ item, isSnapPoint }) => (
        <li
          key={item.id}
          className={cn(
            "flex w-full flex-shrink-0 items-center justify-center rounded-2xl px-4",
            isSnapPoint && "snap-start",
          )}
        >
          <img alt="" className="h-full w-full rounded-2xl object-cover" src={getImageUrl(item.image)} />
        </li>
      )}
      showDots={marketings.length > 1}
    />
  ) : null;
