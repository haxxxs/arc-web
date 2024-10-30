import React, { useRef } from "react";

import { ArrowRightIcon } from "@/assets/icons/arrow-right";
import { SearchNormalIcon } from "@/assets/icons/search-normal";
import { HorizontalScroller } from "@/primitives/horizontal-scroller";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";
import { TabGroup } from "@/primitives/tab-group";
import { chunkArray } from "@/utils/chunk-array";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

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

  tabs: { label: string; value: string }[];
  activeTab: string;

  searchValue: string;
  onSearchChange: (value: string) => void;

  onSelectTab: (category: string) => void;
  onCategoryClick?: (categoryId: string) => void;
}

export const MainPage: React.FC<MainPageProps> = ({
  data,
  isLoading,

  tabs,
  activeTab,

  searchValue,
  onSearchChange,

  onSelectTab,
  onCategoryClick,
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
        role="presentation"
        className="bg-background-secondary focus-within:border-accent flex items-center gap-3 rounded-2xl border-2 border-transparent px-5 py-3.5 text-base"
        onClick={handleSearchFocus}
      >
        <SearchNormalIcon className="stroke-text-secondary h-6 w-6" />
        <input
          ref={inputRef}
          placeholder="Search"
          className="bg-background-secondary text-text placeholder:text-text-secondary mt-0.5 outline-none"
          value={searchValue}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
      </div>

      <TabGroup items={tabs} value={activeTab} size="md" onSelect={onSelectTab} />

      <div className="-ml-4 mb-1 w-[calc(100%+2rem)]">
        {data?.marketings && (
          <HorizontalScroller<MarketingItem>
            items={data.marketings}
            renderItem={({ item, isSnapPoint }) => (
              <li
                key={item.id}
                className={cn(
                  "flex w-full flex-shrink-0 items-center justify-center rounded-2xl px-4",
                  isSnapPoint && "snap-start",
                )}
              >
                <img className="h-full w-full rounded-2xl object-cover" src={getImageUrl(item.image)} alt="" />
              </li>
            )}
          />
        )}
      </div>

      {activeTab === "Categories" &&
        data?.categories &&
        data.categories.map((category) => {
          const categoryPages = chunkArray(category.apps, 3);

          return (
            <div className="-ml-4 mb-5 w-[calc(100%+2rem)]" key={category.id}>
              <div className="mb-2 flex items-end justify-between px-4">
                <h3 className="text-title-1">{category.title}</h3>
                {category.apps.length > 3 && (
                  <button
                    className="text-accent text-headline whitespace-nowrap py-1"
                    type="button"
                    onClick={() => onCategoryClick?.(category.id)}
                  >
                    All
                  </button>
                )}
              </div>

              <HorizontalScroller<AppItem[]>
                showDots={false}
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
                        <ListItem
                          key={app.id}
                          leftTopText={
                            <p className="max-w-[184px] overflow-hidden text-ellipsis whitespace-nowrap">{app.title}</p>
                          }
                          leftBottomText={<p className="line-clamp-2">{app.subtitle}</p>}
                          leftIcon={<img className="h-14 w-14 rounded-xl" src={getImageUrl(app.icon)} alt="" />}
                          rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
                          withSeparator
                          fullWidth
                          className="h-[82px]"
                        />
                      ))}
                    </List>
                  </li>
                )}
              />
            </div>
          );
        })}
    </section>
  );
};
