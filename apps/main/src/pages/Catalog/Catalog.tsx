import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { openTelegramLink } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";
import { useQueryState } from "nuqs";

import { useApps } from "@arc/shared/api/catalog/useApps";
import { useMarketings } from "@arc/shared/api/catalog/useMarketings";
import { useTopApps } from "@arc/shared/api/catalog/useTopApps";
import { useDebounce } from "@arc/shared/hooks/useDebounce";
import { MainPage } from "@arc/ui/features/catalog/main-page";

import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { CatalogRoute } from "@/constants/routes";

const categories = [
  { label: "MAIN.TOP", value: "Top" },
  { label: "MAIN.CATEGORIES", value: "Categories" },
];

export const Catalog: React.FC = () => {
  const navigate = useNavigate();
  const isTma = useAtomValue(isTmaEnvironmentAtom);

  const [activeCategory, setActiveCategory] = useQueryState("activeCategory", {
    defaultValue: "Categories",
  });

  const [searchValue, setSearchValue] = useQueryState("search", {
    defaultValue: "",
    throttleMs: 340,
  });

  const debouncedSearchValue = useDebounce(searchValue, 1000);

  const { data: marketings, isLoading: isMarketingsLoading } = useMarketings();

  const { data, isPending: isCategoriesLoading } = useApps({
    search: debouncedSearchValue,
    enabled: activeCategory === "Categories",
  });

  const { data: topApps, isLoading: isTopAppsLoading } = useTopApps();

  const handleAppClick = useCallback(
    (gameId: string) => {
      navigate(`${CatalogRoute.index}/${gameId}`);
    },
    [navigate],
  );

  const handleCategoryClick = useCallback(
    (categoryId: string) => {
      navigate(`${CatalogRoute.index}/category/${categoryId}`);
    },
    [navigate],
  );

  const handleAdClick = useCallback(
    (url: string) => {
      if (isTma) {
        openTelegramLink(url);
      } else {
        window.open(url, "_blank");
      }
    },
    [isTma],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchValue(value);
      if (activeCategory !== "Categories") {
        setActiveCategory("Categories");
      }
    },
    [setActiveCategory, setSearchValue, activeCategory],
  );

  const handleSelectTab = useCallback(
    (tab: string) => {
      setActiveCategory(tab);
      setSearchValue("");
    },
    [setActiveCategory, setSearchValue],
  );

  return (
    <MainPage
      activeTab={activeCategory}
      categories={data?.categories ?? []}
      displayCategoryLink={!searchValue}
      isCategoriesLoading={isCategoriesLoading}
      isMarketingsLoading={isMarketingsLoading}
      isTopAppsLoading={isTopAppsLoading}
      marketings={marketings ?? []}
      searchValue={searchValue}
      tabs={categories}
      topApps={topApps?.items ?? []}
      onAdClick={handleAdClick}
      onAppClick={handleAppClick}
      onCategoryClick={handleCategoryClick}
      onSearchChange={handleSearchChange}
      onSelectTab={handleSelectTab}
    />
  );
};
