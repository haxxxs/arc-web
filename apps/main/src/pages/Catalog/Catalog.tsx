import { useNavigate } from "react-router-dom";

import { useQueryState } from "nuqs";

import { MainPage } from "@arc/ui/features/catalog/main-page";

import { useApps } from "@/api/catalog/useApps";
import { useMarketings } from "@/api/catalog/useMarketings";
import { useTopApps } from "@/api/catalog/useTopApps";
import { useDebounce } from "@/utils/hooks/useDebounce";

const categories = [
  { label: "Top", value: "Top" },
  { label: "Categories", value: "Categories" },
];

export const Catalog: React.FC = () => {
  const navigate = useNavigate();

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

  const handleCategoryClick = (categoryId: string) => {
    navigate(`/catalog/category/${categoryId}`);
  };

  const handleAppClick = (gameId: string) => {
    navigate(`/catalog/${gameId}`);
  };

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    if (activeCategory !== "Categories") {
      setActiveCategory("Categories");
    }
  };

  const handleSelectTab = (tab: string) => {
    setActiveCategory(tab);
    setSearchValue("");
  };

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
      onAppClick={handleAppClick}
      onCategoryClick={handleCategoryClick}
      onSearchChange={handleSearchChange}
      onSelectTab={handleSelectTab}
    />
  );
};
