import React, { memo, useRef } from "react";

import { SearchNormalIcon } from "@/assets/icons/search-normal";
import { HorizontalScroller } from "@/primitives/horizontal-scroller";
import { List } from "@/primitives/list";
import { TabGroup } from "@/primitives/tab-group";
import { chunkArray } from "@/utils/chunk-array";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

import { AppItem as AppItemComponent } from "./app-item";

interface AppItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  isPartner: boolean;
}

interface MarketingItem {
  id: string;
  image: string;
  title: string;
  url: string;
}

interface CategoryItem {
  id: string;
  title: string;
  apps: AppItem[];
}

export interface MainPageProps {
  data: { marketings: MarketingItem[]; categories: CategoryItem[] } | undefined;

  isLoading: boolean;
  displayCategoryLink: boolean;

  tabs: { label: string; value: string }[];
  activeTab: string;

  searchValue: string;
  onSearchChange: (value: string) => void;

  onSelectTab: (category: string) => void;
  onCategoryClick?: (categoryId: string) => void;
  onAppClick?: (gameId: string) => void;
}

export const MainPage: React.FC<MainPageProps> = ({
  data,

  isLoading,
  displayCategoryLink,

  tabs,
  activeTab,

  searchValue,
  onSearchChange,

  onSelectTab,
  onCategoryClick,
  onAppClick,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleSearchChange = (value: string) => {
    onSearchChange(value);
  };

  const handleSearchFocus = () => {
    inputRef.current?.focus();
  };

  return (
    <section className="flex flex-col gap-3">
      <div
        className="bg-background-secondary focus-within:border-accent flex items-center gap-3 rounded-2xl border-2 border-transparent px-5 py-3.5 text-base"
        role="presentation"
        onClick={handleSearchFocus}
      >
        <SearchNormalIcon className="stroke-text-secondary h-6 w-6" />

        <input
          ref={inputRef}
          className="bg-background-secondary text-text placeholder:text-text-secondary mt-0.5 outline-none"
          placeholder="Search"
          value={searchValue}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
      </div>

      <TabGroup items={tabs} size="md" value={activeTab} onSelect={onSelectTab} />

      <div className="-ml-4 mb-1 w-[calc(100%+2rem)]">
        <Marketings marketings={data?.marketings} />
      </div>

      {activeTab === "Categories" && data?.categories && (
        <Categories
          categories={data.categories}
          isLoading={isLoading}
          onAppClick={onAppClick}
          onSeeAllClick={displayCategoryLink ? onCategoryClick : undefined}
        />
      )}
    </section>
  );
};

const Marketings: React.FC<{ marketings?: MarketingItem[] }> = memo(
  ({ marketings }) =>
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
    ) : null,
  (prevProps, nextProps) => {
    const prevMarketings = prevProps.marketings;
    const nextMarketings = nextProps.marketings;

    return prevMarketings?.length === nextMarketings?.length;
  },
);

Marketings.displayName = "Marketings";

const Categories: React.FC<{
  categories: CategoryItem[];
  isLoading: boolean;
  onAppClick?: (gameId: string) => void;
  onSeeAllClick?: (categoryId: string) => void;
}> = ({ categories, isLoading, onAppClick, onSeeAllClick }) => {
  if (isLoading) return null;

  return categories.map((category) => {
    const categoryPages = chunkArray(category.apps, 3);

    return (
      <div key={category.id} className="-ml-4 mb-5 w-[calc(100%+2rem)]">
        <div className="mb-2 flex items-end justify-between px-4">
          <h3 className="text-title-1">{category.title}</h3>
          {!!onSeeAllClick && category.apps.length > 3 && (
            <button
              className="text-accent text-headline whitespace-nowrap py-1"
              type="button"
              onClick={() => onSeeAllClick?.(category.id)}
            >
              All
            </button>
          )}
        </div>

        <HorizontalScroller<AppItem[]>
          items={categoryPages}
          renderItem={({ item: page, isSnapPoint }) => (
            <li
              key={page[0]?.id}
              className={cn(
                "flex w-[340px] flex-shrink-0 items-start justify-center rounded-2xl pl-4 last:w-[356px] last:pr-4",
                isSnapPoint && "snap-start",
              )}
            >
              <List className="w-full">
                {page.map((app) => (
                  <AppItemComponent
                    key={app.id}
                    icon={getImageUrl(app.icon)}
                    isPartner={app.isPartner}
                    subtitle={app.subtitle}
                    title={app.title}
                    onClick={() => onAppClick?.(app.id)}
                  />
                ))}
              </List>
            </li>
          )}
          showDots={false}
        />
      </div>
    );
  });
};
