import { useState } from "react";
import { useParams } from "react-router-dom";

import { CategoryPage } from "@arc/ui/features/catalog/category-page";

import { useApps } from "@/api/architecton/useApps";
import { useDebounce } from "@/utils/hooks/useDebounce";

export const CatalogCategory: React.FC = () => {
  const { id } = useParams();

  const [searchValue, setSearchValue] = useState("");
  const debouncedSearchValue = useDebounce(searchValue, 1000);

  const { data } = useApps(debouncedSearchValue, id);

  if (!data?.categories[0]) {
    return null;
  }

  return (
    <CategoryPage
      title={data?.categories[0].title}
      apps={data?.categories[0].apps}
      searchValue={searchValue}
      onSearchChange={setSearchValue}
    />
  );
};
