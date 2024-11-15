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

  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
  };

  const handleAppClick = (gameId: string) => {
    navigate(`/catalog/${gameId}`);
  };

  const { promptFilterModal, FilterModalComponent } = useFilterModal(handleFilterChange);

  const { data, isLoading } = useApps({ categoryId: id });

  const filteredApps = useMemo(
    () =>
      data?.categories[0]?.apps.sort((a, b) => {
        if (filters.sortByName) {
          return filters.sortOrder === "asc" ? b.title.localeCompare(a.title) : a.title.localeCompare(b.title);
        }
        // if (filters.sortByRating) {
        //   return b.rating - a.rating;
        // }
        // if (filters.sortByNewest) {
        //   return new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
        // }
        return 0;
      }),
    [data, filters],
  );

  const handleChangeFiltersDirection = () => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      sortOrder: prevFilters.sortOrder === "asc" ? "desc" : "asc",
    }));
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
