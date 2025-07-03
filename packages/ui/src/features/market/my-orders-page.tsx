import React, { useCallback, useMemo, useState } from "react";

import { useTranslation } from "@arc/i18n";

import { Box } from "@/features/market/components/box";
import { Dropdown } from "@/primitives/dropdown";
import { DropdownItem } from "@/primitives/dropdown-item";

import { OrderCard } from "./components/order-card";
import { type MyOrder } from "./types";

type DropdownFilterKeyType = "active" | "history";

interface MyOrdersPageProps {
  onHistoryChange: (k: "active" | "history") => void;
  onUUIDCopy: (uuid: string) => void;
  onOrderCancel: (uuid: string) => void;
  onOrderShare?: (uuid: string) => void;
  ordersListType: DropdownFilterKeyType;
  orders: MyOrder[];
  isLoading: boolean;
  isPending: boolean;
}

const historyDropdownData = [
  { key: "active", value: "ACTIVE" },
  { key: "history", value: "HISTORY" },
];

export const MyOrdersPage: React.FC<MyOrdersPageProps> = ({
  onHistoryChange,
  onUUIDCopy,
  onOrderCancel,
  onOrderShare,
  ordersListType,
  orders,
  isLoading,
  isPending,
}) => {
  const { t } = useTranslation("market");

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [dropdownSelectedKey, setDropdownSelectedKey] = useState<DropdownFilterKeyType>(ordersListType);

  const dropdownHandler = () => {
    if (!isOpen) {
      setIsOpen(true);
    }
  };

  const closeDropdown = () => {
    setIsOpen(false);
  };

  const onChange = useCallback((k: string | number) => {
    setDropdownSelectedKey(k as DropdownFilterKeyType);
    onHistoryChange(k as DropdownFilterKeyType);
    setIsOpen(false);
  }, [onHistoryChange]);

  const dropdownSelectedData = useMemo(
    () => historyDropdownData.find((data) => data.key === dropdownSelectedKey),
    [dropdownSelectedKey],
  );

  return (
    <section className="flex flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h1 className="text-title-1 text-text font-medium">{t("MAIN.MY_ORDERS")}</h1>
        <Dropdown
          className="right-0 z-10 w-32 drop-shadow-xl"
          isOpen={isOpen}
          placehodler={t(dropdownSelectedData?.value || "")}
          onBlur={closeDropdown}
          onClick={dropdownHandler}
        >
          {historyDropdownData.map((dropdownData) => (
            <DropdownItem
              key={dropdownData.key}
              isChecked={dropdownSelectedData?.key === dropdownData.key}
              label={t(dropdownData.value)}
              value={dropdownData.key}
              onClick={onChange}
            />
          ))}
        </Dropdown>
      </div>

      {(!orders?.length || isLoading || isPending) && (
        <Box className="text-text-secondary flex items-center justify-center px-3 py-20">
          {t("MAIN.NO_ORDERS_FOUND")}
        </Box>
      )}

      {!!orders?.length &&
        orders.map((order) => (
          <OrderCard key={order.uuid} order={order} onCancel={onOrderCancel} onShare={onOrderShare} onUUIDCopy={onUUIDCopy} />
        ))}
    </section>
  );
}; 