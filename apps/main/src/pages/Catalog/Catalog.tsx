import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { openTelegramLink } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";
import { useQueryState } from "nuqs";

import { useApps } from "@arc/shared/api/catalog/useApps";
import { useMarketings } from "@arc/shared/api/catalog/useMarketings";
import { useTopApps } from "@arc/shared/api/catalog/useTopApps";
import { SCROLL_CONTAINER_ID } from "@arc/shared/constants/ui";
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

  const getScrollContainer = useCallback(() => document.getElementById(SCROLL_CONTAINER_ID), []);

  const getCurrentScrollPosition = useCallback(() => {
    const scrollContainer = getScrollContainer();
    return scrollContainer ? scrollContainer.scrollTop : 0;
  }, [getScrollContainer]);

  const handleAppClick = useCallback(
    (gameId: string) => {
      const scrollPosition = getCurrentScrollPosition();

      if (scrollPosition > 0) {
        sessionStorage.setItem("catalogScrollPosition", scrollPosition.toString());
      }

      navigate(`/catalog/${gameId}`);
    },
    [navigate, getCurrentScrollPosition],
  );

  const handleCategoryClick = useCallback(
    (categoryId: string) => {
      navigate(`/catalog/category/${categoryId}`);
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
    if (location.pathname === "/catalog") {
      const timer = setTimeout(() => {
        const savedPosition = sessionStorage.getItem("catalogScrollPosition");
        if (savedPosition) {
          const position = parseInt(savedPosition, 10);

          if (!Number.isNaN(position) && position > 0) {
            const scrollContainer = getScrollContainer();
            if (scrollContainer) {
              scrollContainer.scrollTo({
                top: position,
                behavior: "instant",
              });
            }
          }
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [location.pathname, getScrollContainer]);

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
