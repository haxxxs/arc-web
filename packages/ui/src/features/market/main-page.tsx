import React, { useCallback, useMemo, useState } from "react";

import { AddIcon } from "@/assets/icons/add";
import { ArrowRightIcon } from "@/assets/icons/arrow-right";
import { ArrowUpIcon } from "@/assets/icons/arrow-up";
import { MessageQuestionIcon } from "@/assets/icons/message-question";
import { Box } from "@/primitives/box/box";
import { Dropdown } from "@/primitives/dropdown";
import { DropdownItem } from "@/primitives/dropdown-item";
import { IconButton } from "@/primitives/icon-button";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";

interface MainPageProps {
  onBuyClick: () => void;
  onSellClick: () => void;
  onSupportClick: () => void;
}

const historyDropdownData = [
  { key: "active", value: "Active" },
  { key: "history", value: "History" },
];

export const MainPage: React.FC<MainPageProps> = ({ onBuyClick, onSellClick, onSupportClick }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [dropdownSelectedItem, setDropdownSelectedItem] = useState<number>(0);

  const dropDownHandler = () => {
    setIsOpen((isOpen) => !isOpen);
  };

  const closeDropdown = () => {
    setIsOpen(false);
  };

  const onChange = useCallback((k: number) => {
    setDropdownSelectedItem(k);
    setIsOpen(false);
  }, []);

  const dropdownSelectedData = useMemo(() => {
    return historyDropdownData[dropdownSelectedItem];
  }, [dropdownSelectedItem]);

  return (
    <div>
      <section className="flex flex-col gap-3">
        <h1 className="text-title-1 text-text font-medium">P2P Community Market</h1>
        <div className="flex flex-col">
          <Box className="flex w-full items-center justify-around gap-3">
            <IconButton icon={AddIcon} label="Buy" onClick={onBuyClick} />
            <IconButton icon={ArrowUpIcon} label="Sell" onClick={onSellClick} />
          </Box>
          <List className="my-2 w-full">
            <ListItem
              leftIcon={<MessageQuestionIcon className="stroke-accent" />}
              leftIconClassName="self-start"
              leftTopText={"Need Help"}
              leftBottomText={"If you have questions about P2P market"}
              rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
              onClick={onSupportClick}
              withSeparator
            ></ListItem>
            <button className="text-accent text-headline whitespace-nowrap py-3" type="button" onClick={() => {}}>
              Create Order
            </button>
          </List>
        </div>
      </section>
      <section className="mt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-title-1 text-text font-medium">My Orders</h2>
          <Dropdown
            className="right-0 w-[106px] drop-shadow-xl"
            onClick={dropDownHandler}
            onBlur={closeDropdown}
            placehodler={dropdownSelectedData?.value}
            isOpen={isOpen}
          >
            {historyDropdownData.map((dropdownData, index: number) => (
              <DropdownItem
                key={dropdownData.key}
                value={index}
                label={dropdownData.value}
                isChecked={dropdownSelectedData?.key === dropdownData.key}
                onClick={onChange}
              />
            ))}
          </Dropdown>
        </div>
        <Box className="text-text-secondary flex items-center justify-center px-3 py-20">
          Your orders will apear here
        </Box>
      </section>
    </div>
  );
};
