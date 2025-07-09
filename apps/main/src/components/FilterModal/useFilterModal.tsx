import { useState } from "react";

import { FilterModal, OrdersFilterModal } from "./FilterModal";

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

export const useOrdersFilterModal = (
  selectedOrderType: string,
  onOrderTypeChange: (orderType: string) => void
) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => setIsOpen(true);
  const handleClose = () => setIsOpen(false);

  return {
    promptOrdersFilterModal: handleOpen,
    OrdersFilterModalComponent: (
      <OrdersFilterModal
        isOpen={isOpen}
        selectedOrderType={selectedOrderType}
        onClose={handleClose}
        onOrderTypeChange={onOrderTypeChange}
      />
    ),
  };
};
