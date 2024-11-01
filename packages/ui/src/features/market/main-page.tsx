import React, { useCallback, useState } from "react"
import { List } from "@/primitives/list"
import { ListItem } from "@/primitives/list-item"
import { MessageQuestionIcon } from "@/assets/icons/message-question"
import { AddIcon } from "@/assets/icons/add"
import { ArrowUpIcon } from "@/assets/icons/arrow-up"
import { ArrowRightIcon } from "@/assets/icons/arrow-right"
import { IconButton } from "@/primitives/icon-button"
import { Box } from "@/primitives/box/box"
import { DropDown } from "@/primitives/dropdown"
import { DropDownItem } from "@/primitives/dropdown-item"

interface DropDownDto {
  key: string | number;
  value: string;
}
interface MainPageProps {
  buyActionHandler: () => void;
  sellActionHandler: () => void;
  supportHandler: () => void;
}

const historyDropDownData: DropDownDto[] = [
  { key: "active", value: "Active" },
  { key: "history", value: "History" },
]

export const MainPage: React.FC<MainPageProps> = ({
  buyActionHandler,
  sellActionHandler,
  supportHandler
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [dropdownSelectedData, setDropdownSelectedData] = useState<DropDownDto | undefined>(historyDropDownData[0])

  const dropDownHandler = () => {
    setIsOpen(isOpen => !isOpen)
  }

  const onChange = useCallback((k: string | number) => {
    const dropdownData = historyDropDownData.find(d => d.key === k)
    if (dropdownData) {
      setDropdownSelectedData(dropdownData)
    }
    setIsOpen(false)
  }, [])

  return (
    <>
      <section className="flex flex-col gap-3">
        <h1 className="text-title-1 text-text font-medium">P2P Community Market</h1>
        <div className="flex flex-col">
          <Box className="flex items-center gap-3 w-full justify-around">
            <IconButton
              icon={AddIcon}
              label="Buy"
              onClick={buyActionHandler}
            />
            <IconButton
              icon={ArrowUpIcon}
              label="Sell"
              onClick={sellActionHandler}
            />
          </Box>
          <List className="w-full my-2">
            <ListItem
              leftIcon={<MessageQuestionIcon/>}
              leftIconClassName="self-start"
              leftTopText={"Need Help"}
              leftBottomText={"If you have questions about P2P market"}
              rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
              onClick={supportHandler}
              withSeparator
            >
              {/* <div className="flex items-center gap-3 grow" data-to="https://t.me/architecton_support">
                <MessageQuestionIcon className="self-start" />
                <div className="grow">
                  <div className="ads-block-title">Need Help</div>
                  <div className="ads-block-hint">If you have questions about P2P market test</div>
                </div>
                <ArrowRightIcon className="icon-color-secondary" />
              </div> */}

            </ListItem>
            <button
              className="text-accent text-headline whitespace-nowrap py-3"
              type="button"
              onClick={() => {}}
            >Create Order</button>
          </List>
        </div>
      </section>
      <section className="mt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-title-1 text-text font-medium">My Orders</h2>
          <DropDown 
            className="right-0 drop-shadow-xl w-[106px]"
            onClick={dropDownHandler}
            placeHodler={dropdownSelectedData?.value}
            isOpen={isOpen}
          >
            {historyDropDownData.map((dropdownData: DropDownDto) => (
              <DropDownItem 
                key={dropdownData.key}
                keyParam={dropdownData.key}
                value={dropdownData.value} 
                isChecked={dropdownSelectedData?.key === dropdownData.key}
                onClick={onChange}
              />
            ))}
          </DropDown>
        </div>
        <Box className="flex items-center justify-center text-text-secondary py-20 px-3">Your orders will apear here</Box>
      </section>
    </>
  ) 
}