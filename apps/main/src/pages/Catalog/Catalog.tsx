import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useQueryState } from "nuqs";

import { MainPage } from "@arc/ui/features/catalog/main-page";

import { useApps } from "@/api/architecton/useApps";
import { useDebounce } from "@/utils/hooks/useDebounce";

const categories = [
  { label: "Top", value: "Top" },
  { label: "Categories", value: "Categories" },
  { label: "Favorites", value: "Favorites" },
];

export const Catalog: React.FC = () => {
  const [activeCategory, setActiveCategory] = useQueryState("activeCategory", {
    defaultValue: "Categories",
  });

  const [searchValue, setSearchValue] = useState("");

  const debouncedSearchValue = useDebounce(searchValue, 1000);

  const navigate = useNavigate();

  const { data, isPending } = useApps(debouncedSearchValue);

  const handleCategoryClick = (categoryId: string) => {
    navigate(`/catalog/category/${categoryId}`);
  };

  const handleAppClick = (gameId: string) => {
    navigate(`/catalog/${gameId}`);
  };

  return (
    <MainPage
      activeTab={activeCategory}
      data={data}
      displayCategoryLink={!debouncedSearchValue}
      isLoading={isPending}
      searchValue={searchValue}
      tabs={categories}
      onAppClick={handleAppClick}
      onCategoryClick={handleCategoryClick}
      onSearchChange={setSearchValue}
      onSelectTab={setActiveCategory}
    />
  );
};
