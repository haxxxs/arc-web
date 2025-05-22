import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useQueryState } from "nuqs";

import { useApps } from "@arc/shared/api/catalog/useApps";
import { useMarketings } from "@arc/shared/api/catalog/useMarketings";
import { useTopApps } from "@arc/shared/api/catalog/useTopApps";
import { useDebounce } from "@arc/shared/hooks/useDebounce";
import { MainPage } from "@arc/ui/features/catalog/main-page";

import { ScrollToTopOnMount } from "@/components/ScrollToTopOnMount";
import { CatalogRoute } from "@/constants/routes";
import { usePlatformFeature } from "@/hooks/platform";
import { useCatalogScrollPosition } from "@/hooks/useCatalogScrollPosition";

const categories = [
  { label: "MAIN.TOP", value: "Top" },
  { label: "MAIN.CATEGORIES", value: "Categories" },
];

export const Catalog: React.FC = () => {
  const navigate = useNavigate();
  const lp = usePlatformFeature();
  const { openLink } = lp;

  // const isTma = lp.usePlatformData().platform === "tma";

  const { saveScrollPosition, shouldPreventScrollToTop } = useCatalogScrollPosition();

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

  useEffect(() => {
    console.log(data);
  }, [data]);

  const { data: topApps, isLoading: isTopAppsLoading } = useTopApps();

  const handleAppClick = useCallback(
    (gameId: string, slug?: string) => {
      saveScrollPosition();
      if (slug) {
        navigate(`${CatalogRoute.index}/${slug}`);
      } else {
        navigate(`${CatalogRoute.index}/${gameId}`);
      }
    },
    [navigate, saveScrollPosition],
  );

  const handleCategoryClick = useCallback(
    (categoryId: string) => {
      saveScrollPosition();
      navigate(`${CatalogRoute.index}/category/${categoryId}`);
    },
    [navigate, saveScrollPosition],
  );

  // const handleAdClick = useCallback(
  //   (url: string) => {
  //     if (isTma) {
  //       lp.openLink(url);
  //     } else {
  //       window.open(url, "_blank");
  //     }
  //   },
  //   [isTma],
  // );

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
    <>
      <ScrollToTopOnMount skip={shouldPreventScrollToTop()} />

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
        onAdClick={openLink}
        onAppClick={handleAppClick}
        onCategoryClick={handleCategoryClick}
        onSearchChange={handleSearchChange}
        onSelectTab={handleSelectTab}
      />
    </>
  );
};
