import React, { useCallback, useMemo, useState } from "react";

import { AddIcon } from "@/assets/icons/add";
import { ArrowRightIcon } from "@/assets/icons/arrow-right";
import { ArrowUpIcon } from "@/assets/icons/arrow-up";
import { MessageQuestionIcon } from "@/assets/icons/message-question";
import { Box } from "@/primitives/box";
import { Dropdown } from "@/primitives/dropdown";
import { DropdownItem } from "@/primitives/dropdown-item";
import { IconButton } from "@/primitives/icon-button";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";

interface MainPageProps {
  onBuyClick: () => void;
  onSellClick: () => void;
  onSupportClick: () => void;
  onOrderCreate: () => void;
  onHistoryChange: (k: "active" | "history") => void;
  ordersListType: DropdownFilterKeyType;
  children: React.ReactNode;
}

type DropdownFilterKeyType = "active" | "history";

const historyDropdownData = [
  { key: "active", value: "Active" },
  { key: "history", value: "History" },
];

export const MainPage: React.FC<MainPageProps> = ({
  onBuyClick,
  onSellClick,
  onSupportClick,
  onOrderCreate,
  onHistoryChange,
  ordersListType,
  children,
}) => {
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

  const dropdownSelectedData = useMemo(() => {
    return historyDropdownData.find((data) => data.key === dropdownSelectedKey);
  }, [dropdownSelectedKey]);

  return (
    <>
      <section className="flex flex-col gap-3">
        <h1 className="text-title-1 text-text font-medium">P2P Community Market</h1>
        <div className="flex flex-col">
          <Box className="flex w-full items-center justify-around gap-3">
            <IconButton icon={AddIcon} label="Buy" onClick={onBuyClick} />
            <IconButton icon={ArrowUpIcon} label="Sell" onClick={onSellClick} />
          </Box>
          <List className="my-2 w-full" onExpand={onOrderCreate} expandText="Create Order">
            <ListItem
              leftIcon={<MessageQuestionIcon className="stroke-accent" />}
              leftIconClassName="self-start"
              leftTopText={"Need Help"}
              leftBottomText={"If you have questions about P2P market"}
              rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
              onClick={onSupportClick}
              withSeparator
            />
          </List>
        </div>
      </section>
      <section className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <h2 className="text-title-1 text-text font-medium">My Orders</h2>
          <Dropdown
            className="right-0 z-10 w-[106px] drop-shadow-xl"
            onClick={dropdownHandler}
            onBlur={closeDropdown}
            placehodler={dropdownSelectedData?.value}
            isOpen={isOpen}
          >
            {historyDropdownData.map((dropdownData) => (
              <DropdownItem
                key={dropdownData.key}
                value={dropdownData.key}
                label={dropdownData.value}
                isChecked={dropdownSelectedData?.key === dropdownData.key}
                onClick={onChange}
              />
            ))}
          </Dropdown>
        </div>
        {children}
      </section>
    </>
  );
};
