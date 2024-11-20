import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@arc/ui/cn";
import { Drawer } from "@arc/ui/drawer";
import { AssetIcon } from "@arc/ui/features/market/components/asset-icon";
import { List } from "@arc/ui/list";
import { SearchBlock } from "@arc/ui/search-block";
import { Section } from "@arc/ui/section";

import { type CoinDTO } from "@/api/architecton/useWalletsInfo";

interface AssetsModalProps {
  assets: any;
  nfts?: any;
  isOpen: boolean;
  title: string;
  showResetButton?: boolean;
  onClose: () => void;
  onSearch: (v: string) => void;
  onAssetSelect: (v: CoinDTO | undefined) => void;
  onNFTSelect: (v: any) => void;
}

type TabType = "Assets" | "NFT";

export const AssetsModal: React.FC<AssetsModalProps> = ({
  assets,
  nfts,
  isOpen,
  title,
  showResetButton,
  onClose,
  onSearch,
  onAssetSelect,
  onNFTSelect,
}) => {
  const { t } = useTranslation();
  const [tabs, setTabs] = useState<TabType[]>([]);
  const [searchValue, setSearchValue] = useState<string>("");
  const [currentTab, setCurrentTab] = useState<"Assets" | "NFT">("Assets");

  useEffect(() => {
    const tabs: TabType[] = [];
    if (assets) tabs.push("Assets");
    if (nfts) tabs.push("NFT");
    setTabs(tabs);
  }, [assets, nfts]);

  useEffect(() => {
    onSearch(searchValue);
  }, [searchValue]);

  const tabHandler = (tab: "Assets" | "NFT") => {
    if (tabs?.length <= 1 || currentTab === tab) {
      return;
    }
    const sortedTabs = tabs.sort((a) => (a === tab ? -1 : 1));
    setCurrentTab(tab);
    setTabs(sortedTabs);
  };

  const closeHandler = () => {
    setSearchValue("");
    onClose();
  };

  return (
    <Drawer height="full" isOpen={isOpen} title={title} onClose={closeHandler}>
      <Section className="mx-4 mt-4">
        <SearchBlock value={searchValue} onChange={setSearchValue} />
        {tabs && (
          <div className="my-2 flex items-end gap-2">
            {tabs.map((tab) => (
              <span
                key={tab}
                className={cn("text-title-1", { "text-title-2 text-text-secondary": currentTab !== tab })}
                onClick={() => tabHandler(tab)}
              >
                {tab}
              </span>
            ))}
          </div>
        )}
        {currentTab === "Assets" && assets && (
          <List className="">
            {showResetButton && (
              <div
                className="text-accent flex items-center gap-2 border-b border-b-black/5 px-4 py-3 text-base"
                onClick={() => onAssetSelect(undefined)}
              >
                {t("MARKET.ORDERS_LIST.CLEAR_FILTER")}
              </div>
            )}
            {assets.map((asset: any) => (
              <div
                key={asset.meta?.address}
                className="flex items-center gap-2 border-b border-b-black/5 px-4 py-3 last:border-b-0"
                onClick={() => onAssetSelect(asset)}
              >
                <AssetIcon
                  className="h-8 w-8 rounded-full"
                  image={asset.meta?.image as string}
                  imageData={asset.meta?.imageData as string}
                />
                <span className="text-base">{asset.meta?.name}</span>
              </div>
            ))}
          </List>
        )}
        {currentTab === "NFT" && nfts && (
          <List className="">
            {nfts.map((asset: any) => (
              <div
                key={asset.meta?.address}
                className="flex items-center gap-2 border-b border-b-black/5 px-4 py-3 last:border-b-0"
                onClick={() => onNFTSelect(asset)}
              >
                <AssetIcon
                  className="h-12 w-12 rounded-lg"
                  image={asset.meta?.image as string}
                  imageData={asset.meta?.imageData as string}
                />
                <span className="text-base">{asset.meta?.name}</span>
              </div>
            ))}
          </List>
        )}
      </Section>
    </Drawer>
  );
};
