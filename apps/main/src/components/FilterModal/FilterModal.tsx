import React from "react";
import toast from "react-hot-toast";

import { Drawer } from "@arc/ui/drawer";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

interface FilterOptions {
  sortByName: boolean;
  sortByRating: boolean;
  sortByNewest: boolean;
  sortOrder: string;
}

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFilterChange: (filters: FilterOptions) => void;
}

const DEFAULT_FILTERS: FilterOptions = {
  sortByName: false,
  sortByRating: false,
  sortByNewest: false,
  sortOrder: "",
};

export const FilterModal: React.FC<FilterModalProps> = ({ isOpen, onClose, onFilterChange }) => {
  const [filters, setFilters] = React.useState<FilterOptions>(DEFAULT_FILTERS);

  const toggleFilter = (filterKey: keyof FilterOptions) => {
    setFilters((oldFilters) => {
      const newFilters = {
        ...oldFilters,
        [filterKey]: !oldFilters[filterKey],
      };
      onFilterChange(newFilters);
      return newFilters;
    });
  };

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
    onFilterChange(DEFAULT_FILTERS);
  };

  return (
    <Drawer height="md" isOpen={isOpen} title="Filter settings" onClose={onClose}>
      <div className="h-full w-full px-4 py-2">
        <List withGap>
          <ListItem
            leftTopText={<p className="text-text">Sort by name</p>}
            rightTopText={<p className="text-accent">{filters.sortByName ? "ON" : "OFF"}</p>}
            onClick={() => toggleFilter("sortByName")}
          />
          <ListItem
            className="opacity-50"
            leftTopText={<p className="text-text">Sort by rating</p>}
            rightTopText={<p className="text-accent">{filters.sortByRating ? "ON" : "OFF"}</p>}
            onClick={() => toast("This filter is coming soon. Stay tuned for updates!")}
          />
          <ListItem
            className="opacity-50"
            leftTopText={<p className="text-text">Sort by newest</p>}
            rightTopText={<p className="text-accent">{filters.sortByNewest ? "ON" : "OFF"}</p>}
            onClick={() => toast("This filter is coming soon. Stay tuned for updates!")}
          />
          {!(JSON.stringify(filters) === JSON.stringify(DEFAULT_FILTERS)) && (
            <ListItem leftTopText={<p className="text-accent">Clear filter</p>} onClick={clearFilters} />
          )}
        </List>
      </div>
    </Drawer>
  );
};
