import React from "react";

import { useTranslation } from "@arc/i18n";

import { HorizontalScroller } from "@/primitives/horizontal-scroller";
import { List } from "@/primitives/list";
import { chunkArray } from "@/utils/chunk-array";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

import { AppItem as AppItemComponent } from "./app-item";
import { CategoriesSkeleton } from "./categories-skeleton";

interface AppItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  isPartner: boolean;
  slug: string;
}

interface CategoryItem {
  id: string;
  title: string;
  apps: AppItem[];
}

export const Categories: React.FC<{
  categories: CategoryItem[];
  isLoading: boolean;
  onAppClick?: (gameId: string, slug?: string) => void;
  onSeeAllClick?: (categoryId: string) => void;
}> = ({ categories, isLoading, onAppClick, onSeeAllClick }) => {
  const { t } = useTranslation("catalog");

  if (isLoading) return <CategoriesSkeleton />;

  return categories.map((category) => {
    const categoryPages = chunkArray(category.apps, 3);

    return (
      <div key={category.id} className="-ml-4 mb-5 w-[calc(100%+2rem)]">
        <div className="mb-2 flex items-end justify-between px-4">
          <h3 className="text-title-1 text-text">{category.title}</h3>
          {!!onSeeAllClick && category.apps.length > 3 && (
            <button
              className="text-accent text-headline whitespace-nowrap py-1"
              type="button"
              onClick={() => onSeeAllClick?.(category.id)}
            >
              {t("MAIN.ALL")}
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
                    onClick={() => onAppClick?.(app.id, app.slug)}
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
