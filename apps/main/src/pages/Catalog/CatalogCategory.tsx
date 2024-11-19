import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { CategoryPage } from "@arc/ui/features/catalog/category-page";

import { useApps } from "@/api/catalog/useApps";
import { useFilterModal } from "@/components/FilterModal/useFilterModal";
import { ScrollToTopOnMount } from "@/components/ScrollToTopOnMount";

export const CatalogCategory: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    sortByName: false,
    sortByRating: false,
    sortByNewest: false,
    sortOrder: "asc",
  });
  const [sortOrder, setSortOrder] = useState("asc");

  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
  };

  const handleAppClick = (gameId: string) => {
    navigate(`/catalog/${gameId}`);
  };

  const { promptFilterModal, FilterModalComponent } = useFilterModal(handleFilterChange);

  const { data, isLoading } = useApps({ categoryId: id });

  const filteredApps = useMemo(() => {
    if (!data) return [];

    const apps = data.categories[0]?.apps ?? [];

    const sortedApps = [...apps];

    if (filters.sortByName) {
      sortedApps.sort((a, b) =>
        sortOrder === "asc"
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title)
      );
    }

    return sortedApps;
  }, [data, filters.sortByName, sortOrder]);

  const handleChangeFiltersDirection = () => {
    setSortOrder((prevSortOrder) => (prevSortOrder === "asc" ? "desc" : "asc"));
  };

  const isAnyFilterActive = filters.sortByName || filters.sortByRating || filters.sortByNewest;

  return (
    <>
      <ScrollToTopOnMount />
      <CategoryPage
        apps={filteredApps}
        FilterDrawerComponent={FilterModalComponent}
        filtersValue={filters}
        isAnyFilterActive={isAnyFilterActive}
        isLoading={isLoading}
        title={data?.categories?.[0]?.title ?? ""}
        onAppClick={handleAppClick}
        onChangeRotateFilter={handleChangeFiltersDirection}
        onPromptFilterDrawer={promptFilterModal}
      />
    </>
  );
};
