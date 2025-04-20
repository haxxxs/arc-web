import React, { useCallback, useMemo, useState } from "react";

import { useTranslation } from "@arc/i18n";

import { AddIcon } from "@/assets/icons/add";
import { ArrowRightIcon } from "@/assets/icons/arrow-right";
import { ArrowUpIcon } from "@/assets/icons/arrow-up";
import { MessageQuestionIcon } from "@/assets/icons/message-question";
import { Box } from "@/features/market/components/box";
import { Dropdown } from "@/primitives/dropdown";
import { DropdownItem } from "@/primitives/dropdown-item";
import { IconButton } from "@/primitives/icon-button";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";

import { OrderCard } from "./components/order-card";
import { type MyOrder } from "./types";

type DropdownFilterKeyType = "active" | "history";
interface MainPageProps {
  onBuyClick: () => void;
  onSellClick: () => void;
  onSupportLinkClick: (url: string) => Promise<boolean>;
  onOrderCreate: () => void;
  onHistoryChange: (k: "active" | "history") => void;
  onUUIDCopy: (uuid: string) => void;
  onOrderCancel: (uuid: string) => void;
  ordersListType: DropdownFilterKeyType;
  orders: MyOrder[];
  isLoading: boolean;
  isPending: boolean;
  isWalletConnected: boolean;
}

const historyDropdownData = [
  { key: "active", value: "ACTIVE" },
  { key: "history", value: "HISTORY" },
];

export const MainPage: React.FC<MainPageProps> = ({
  onBuyClick,
  onSellClick,
  onSupportLinkClick,
  onOrderCreate,
  onHistoryChange,
  onUUIDCopy,
  onOrderCancel,
  ordersListType,
  orders,
  isLoading,
  isPending,
  isWalletConnected,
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
  }, []);

  const dropdownSelectedData = useMemo(
    () => historyDropdownData.find((data) => data.key === dropdownSelectedKey),
    [dropdownSelectedKey],
  );

  return (
    <>
      <section className="flex flex-col gap-2">
        <h1 className="text-title-1 text-text font-medium">{t("MAIN.TITLE")}</h1>
        <div className="flex flex-col">
          <Box className="flex w-full items-center justify-around gap-3">
            <IconButton icon={AddIcon} label={t("MAIN.BUY")} onClick={onBuyClick} />
            <IconButton icon={ArrowUpIcon} label={t("MAIN.SELL")} onClick={onSellClick} />
          </Box>
          <List
            className="my-2 w-full"
            expandText={t("MAIN.CREATE_ORDER")}
            isExpandDisabled={!isWalletConnected}
            onExpand={onOrderCreate}
          >
            <ListItem
              leftBottomText={t("MAIN.NEED_HELP")}
              leftIcon={<MessageQuestionIcon className="stroke-accent" />}
              leftIconClassName="self-start"
              leftTopText={t("MAIN.NEED_HELP_ACTION")}
              rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
              withSeparator
              onClick={() => onSupportLinkClick("https://t.me/architecton_support")}
            />
          </List>
        </div>
      </section>
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-title-1 text-text font-medium">{t("MAIN.MY_ORDERS")}</h2>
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
            <OrderCard key={order.uuid} order={order} onCancel={onOrderCancel} onUUIDCopy={onUUIDCopy} />
          ))}
      </section>
    </>
  );
};
