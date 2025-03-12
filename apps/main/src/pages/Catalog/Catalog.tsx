import { useCallback, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import { openTelegramLink } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";
import { useQueryState } from "nuqs";

import { useApps } from "@arc/shared/api/catalog/useApps";
import { useMarketings } from "@arc/shared/api/catalog/useMarketings";
import { useTopApps } from "@arc/shared/api/catalog/useTopApps";
import { useDebounce } from "@arc/shared/hooks/useDebounce";
import { MainPage } from "@arc/ui/features/catalog/main-page";

import { isTmaEnvironmentAtom } from "../../atoms/ui";

const categories = [
  { label: "MAIN.TOP", value: "Top" },
  { label: "MAIN.CATEGORIES", value: "Categories" },
];

export const Catalog: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const scrollPositionRef = useRef<number>(0);
  const catalogRef = useRef<HTMLDivElement>(null);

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
      if (catalogRef.current) {
        scrollPositionRef.current = window.scrollY;
      }
      navigate(`/catalog/${gameId}`);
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

  useEffect(() => {
    const timer = setTimeout(() => {
      if (catalogRef.current && scrollPositionRef.current > 0) {
        window.scrollTo({
          top: scrollPositionRef.current,
          behavior: 'instant'
        });
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div ref={catalogRef}>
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
    </div>
  );
};
