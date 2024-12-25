import React, { useEffect, useState } from "react";

import { useTranslation } from "@arc/i18n";
import { cn } from "@arc/ui/cn";
import { Drawer } from "@arc/ui/drawer";
import { AssetIcon } from "@arc/ui/features/market/components/asset-icon";
import { Box } from "@arc/ui/features/market/components/box";
import { List } from "@arc/ui/list";
import { SearchBlock } from "@arc/ui/search-block";
import { Section } from "@arc/ui/section";

import { type CoinDTO } from "@/api/architecton/useWalletsInfo";

interface AssetsModalProps {
  assets: CoinDTO[] | undefined;
  nfts?: string[]; // TODO: исправить тип NFT при внедрении функционала по NFT
  isOpen: boolean;
  title: string;
  showResetButton?: boolean;
  onClose: () => void;
  onSearch: (v: string) => void;
  onAssetSelect: (v: CoinDTO | undefined) => void;
  onNFTSelect?: (v: string) => void;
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
}) => {
  const { t } = useTranslation("market");
  const [tabs, setTabs] = useState<TabType[]>([]);
  const [searchValue, setSearchValue] = useState<string>("");
  const [currentTab, setCurrentTab] = useState<"Assets" | "NFT">("Assets");

  useEffect(() => {
    const _tabs: TabType[] = [];
    if (assets) _tabs.push("Assets");
    if (nfts) _tabs.push("NFT");
    setTabs(_tabs);
  }, [assets, nfts]);

  useEffect(() => {
    onSearch(searchValue);
  }, [searchValue, onSearch]);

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
              <button
                key={tab}
                className={cn("text-title-1", { "text-title-2 text-text-secondary": currentTab !== tab })}
                type="button"
                onClick={() => tabHandler(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
        )}
        {currentTab === "Assets" && assets && (
          <List>
            {showResetButton && (
              <button
                className="text-accent flex items-center gap-2 border-b border-b-black/5 px-4 py-3 text-base"
                type="button"
                onClick={() => onAssetSelect(undefined)}
              >
                {t("ORDERS_LIST.CLEAR_FILTER")}
              </button>
            )}
            {assets.map((asset: CoinDTO) => (
              <button
                key={asset.meta?.address}
                className="flex items-center gap-2 border-b border-b-black/5 px-4 py-3 last:border-b-0"
                type="button"
                onClick={() => onAssetSelect(asset)}
              >
                <AssetIcon
                  className="h-8 w-8 rounded-full"
                  image={asset.meta?.image as string}
                  imageData={asset.meta?.imageData as string}
                />
                <span className="text-base">{asset.meta?.name}</span>
              </button>
            ))}
          </List>
        )}
        {currentTab === "NFT" && nfts && (
          <Box className="text-text-secondary flex items-center justify-center px-3 py-20">Comming Soon</Box>
        )}
      </Section>
    </Drawer>
  );
};
