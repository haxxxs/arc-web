import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";
import { useQueryState } from "nuqs";

import { MainPage } from "@arc/ui/features/catalog/main-page";

import { useApps } from "@/api/catalog/useApps";
import { useMarketings } from "@/api/catalog/useMarketings";
import { useTopApps } from "@/api/catalog/useTopApps";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { useDebounce } from "@/utils/hooks/useDebounce";

const categories = [
  { label: "MAIN.TOP", value: "Top" },
  { label: "MAIN.CATEGORIES", value: "Categories" },
];

export const Catalog: React.FC = () => {
  const navigate = useNavigate();
  const utils = useUtils();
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

  const handleCategoryClick = useCallback(
    (categoryId: string) => {
      navigate(`/catalog/category/${categoryId}`);
    },
    [navigate],
  );

  const handleAppClick = useCallback(
    (gameId: string) => {
      navigate(`/catalog/${gameId}`);
    },
    [navigate],
  );

  const handleAdClick = useCallback(
    (url: string) => {
      if (isTma) {
        utils.openTelegramLink(url);
      } else {
        window.open(url, "_blank");
      }
    },
    [isTma, utils],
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
