import { FilterDownIcon } from "@/assets/icons/filter-down";
import { FilterSquare } from "@/assets/icons/filter-square";
import { FilterUpIcon } from "@/assets/icons/filter-up";
import { List } from "@/primitives/list";
import { Skeleton } from "@/primitives/skeleton";
import { getImageUrl } from "@/utils/get-image-url";
import { getIndent } from "@/utils/get-intend";

import { AppItem } from "./components/app-item";
import { AppsListSkeleton } from "./components/apps-list-skeleton";

interface App {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  isPartner: boolean;
}

interface Filters {
  sortByName: boolean;
  sortByRating: boolean;
  sortByNewest: boolean;
  sortOrder: string;
}

interface CategoryPageProps {
  title: string;
  apps: App[] | undefined;
  isLoading: boolean;
  FilterDrawerComponent: JSX.Element;
  isAnyFilterActive: boolean;
  filtersValue: Filters;
  onChangeRotateFilter: () => void;
  onPromptFilterDrawer: () => void;
  onAppClick: (gameId: string) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  title,
  isLoading,
  onAppClick,
  filtersValue,
  isAnyFilterActive,
  apps,
  onChangeRotateFilter,
  onPromptFilterDrawer,
  FilterDrawerComponent,
}) => (
  <div className="pb-4">
    <div className="my-2 flex items-center justify-between">
      {isLoading ? (
        <Skeleton className="w-32" rounded="lg" size="title-1" />
      ) : (
        <h1 className="text-title-1 text-text flex">{title}</h1>
      )}
      <div className="flex">
        {isAnyFilterActive && (
          <button type="button" onClick={onChangeRotateFilter}>
            {filtersValue.sortOrder === "asc" ? (
              <FilterUpIcon className="stroke-accent" />
            ) : (
              <FilterDownIcon className="stroke-accent" />
            )}
          </button>
        )}
        <button type="button" onClick={onPromptFilterDrawer}>
          <FilterSquare className="stroke-text" />
        </button>
      </div>
    </div>

    {isLoading ? (
      <AppsListSkeleton />
    ) : (
      <List>
        {apps?.map((app, idx) => (
          <AppItem
            key={app.id}
            icon={getImageUrl(app.icon)}
            indent={getIndent(apps.length)}
            index={idx}
            isPartner={app.isPartner}
            subtitle={app.subtitle}
            title={app.title}
            onClick={() => onAppClick?.(app.id)}
          />
        ))}
      </List>
    )}

    {FilterDrawerComponent}
  </div>
);
