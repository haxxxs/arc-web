import { useState } from "react";

import { FilterModal } from "./FilterModal";

interface FilterOptions {
  sortByName: boolean;
  sortByRating: boolean;
  sortByNewest: boolean;
  sortOrder: string;
}

export const useFilterModal = (onFilterChange: (filters: FilterOptions) => void) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);

  return {
    promptFilterModal: handleOpen,
    FilterModalComponent: <FilterModal isOpen={isOpen} onClose={handleClose} onFilterChange={onFilterChange} />,
  };
};
