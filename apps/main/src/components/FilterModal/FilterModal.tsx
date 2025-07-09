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

interface OrdersFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedOrderType: string;
  onOrderTypeChange: (orderType: string) => void;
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
      <div className="p-4">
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

export const OrdersFilterModal: React.FC<OrdersFilterModalProps> = ({
  isOpen,
  onClose,
  selectedOrderType,
  onOrderTypeChange
}) => {
  const { t } = useTranslation("market");

  const orderTypes = [
    { value: "all", label: t("ORDERS_LIST.ALL") },
    { value: "jetton-to-jetton", label: t("ORDERS_LIST.JETTON_TO_JETTON") },
    { value: "ton-to-jetton", label: t("ORDERS_LIST.TON_TO_JETTON") },
    { value: "jetton-to-ton", label: t("ORDERS_LIST.JETTON_TO_TON") },
    { value: "nft-to-jetton", label: t("ORDERS_LIST.NFT_TO_JETTON") },
    { value: "nft-to-ton", label: t("ORDERS_LIST.NFT_TO_TON") },
    { value: "ton-to-nft", label: t("ORDERS_LIST.TON_TO_NFT") },
    { value: "jetton-to-nft", label: t("ORDERS_LIST.JETTON_TO_NFT") },
  ];

  const handleOrderTypeSelect = (orderType: string) => {
    onOrderTypeChange(orderType);
    onClose();
  };

  return (
    <Drawer height="lg" isOpen={isOpen} title={t("ORDERS_LIST.FILTER_ORDERS")} onClose={onClose}>
      <div className="p-4 pb-20">
        <List withGap>
          {orderTypes.map((orderType) => (
            <ListItem
              key={orderType.value}
              leftTopText={<p className="text-text">{orderType.label}</p>}
              rightTopText={
                selectedOrderType === orderType.value ? (
                  <p className="text-accent">✓</p>
                ) : null
              }
              onClick={() => handleOrderTypeSelect(orderType.value)}
            />
          ))}
        </List>
      </div>
    </Drawer>
  );
};
