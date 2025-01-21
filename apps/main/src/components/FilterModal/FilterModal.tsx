import React, { useEffect } from "react";
import toast from "react-hot-toast";

import { useTranslation } from "@arc/i18n";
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
  const { t } = useTranslation("catalog");
  const [filters, setFilters] = React.useState<FilterOptions>(DEFAULT_FILTERS);

  useEffect(() => {
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const toggleFilter = (filterKey: keyof FilterOptions) => {
    setFilters((oldFilters) => ({
      ...oldFilters,
      [filterKey]: !oldFilters[filterKey],
    }));
  };

  const clearFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  return (
    <Drawer height="md" isOpen={isOpen} title={t("FILTER.TITLE")} onClose={onClose}>
      <div className="h-full w-full px-4 py-2">
        <List withGap>
          <ListItem
            leftTopText={<p className="text-text">{t("FILTER.SORT_BY_NAME")}</p>}
            rightTopText={<p className="text-accent">{filters.sortByName ? t("FILTER.ON") : t("FILTER.OFF")}</p>}
            onClick={() => toggleFilter("sortByName")}
          />
          <ListItem
            className="opacity-50"
            leftTopText={<p className="text-text">{t("FILTER.SORT_BY_RATING")}</p>}
            rightTopText={<p className="text-accent">{filters.sortByRating ? t("FILTER.ON") : t("FILTER.OFF")}</p>}
            onClick={() => toast(t("FILTER.COMING_SOON"))}
          />
          <ListItem
            className="opacity-50"
            leftTopText={<p className="text-text">{t("FILTER.SORT_BY_NEWEST")}</p>}
            rightTopText={<p className="text-accent">{filters.sortByNewest ? t("FILTER.ON") : t("FILTER.OFF")}</p>}
            onClick={() => toast(t("FILTER.COMING_SOON"))}
          />
          {/* TODO: remove JSON.stringify */}
          {!(JSON.stringify(filters) === JSON.stringify(DEFAULT_FILTERS)) && (
            <ListItem leftTopText={<p className="text-accent">{t("FILTER.CLEAR_FILTER")}</p>} onClick={clearFilters} />
          )}
        </List>
      </div>
    </Drawer>
  );
};
