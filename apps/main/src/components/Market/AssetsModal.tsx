import React, { useEffect, useState } from "react";

import { type InfiniteData } from "@tanstack/react-query";

import { useTranslation } from "@arc/i18n";
import { cn } from "@arc/ui/cn";
import { Drawer } from "@arc/ui/drawer";
// TODO: remove this
import { AssetIcon } from "@arc/ui/features/market/components/asset-icon";
import { List } from "@arc/ui/list";
import { SearchBlock } from "@arc/ui/search-block";
import { Section } from "@arc/ui/section";

import { type NFTDTO, type XOR } from "@/api/architecton/useInfinityNFTs";
import { type CoinDTO } from "@/api/architecton/useWalletsInfo";
import { type DeDustAsset } from "@/api/deDust/useAssetsList";

type TabType = "Assets" | "NFT";
type AssetType = XOR<CoinDTO, DeDustAsset>;
interface AssetsModalProps {
  assets: AssetType[] | undefined;
  nfts?: InfiniteData<{ nfts: NFTDTO[]; page: number } | undefined, unknown>;
  isOpen: boolean;
  title: string;
  showResetButton?: boolean;
  loaderComponent: React.ReactNode;
  onClose: () => void;
  onSearch: (v: string, currentTab: TabType) => void;
  onAssetSelect: (v: CoinDTO | undefined) => void;
  onNFTSelect: (v: NFTDTO) => void;
}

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
  loaderComponent: LoaderComponent,
}) => {
  const { t } = useTranslation("market");
  const [tabs, setTabs] = useState<TabType[]>([]);
  const [searchValue, setSearchValue] = useState<string>("");
  const [currentTab, setCurrentTab] = useState<"Assets" | "NFT">("Assets");

  useEffect(() => {
    if (!isOpen) {
      setSearchValue("");
      setCurrentTab("Assets");
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const _tabs: TabType[] = [];
      if (assets) _tabs.push("Assets");
      if (nfts) _tabs.push("NFT");
      setTabs(_tabs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    onSearch(searchValue, currentTab);
  }, [searchValue, onSearch, currentTab]);

  const tabHandler = (tab: "Assets" | "NFT") => {
    if (tabs?.length <= 1 || currentTab === tab) {
      return;
    }
    const sortedTabs = tabs.sort((a) => (a === tab ? -1 : 1));
    setCurrentTab(tab);
    setTabs(sortedTabs);
    setSearchValue("");
  };

  return (
    <Drawer height="full" isOpen={isOpen} title={title} onClose={onClose}>
      <Section className="mx-4 mt-4">
        <SearchBlock value={searchValue} onChange={setSearchValue} />
        {tabs.length && (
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
            {assets.map((asset: AssetType) => {
              if ("asset" in asset) {
                return <div key={asset.asset?.address}>{asset.balance}</div>;
              } else {
                return (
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
                );
              }
            })}
          </List>
        )}
        {currentTab === "NFT" &&
          nfts?.pages.map((page, idx) => (
            <React.Fragment key={page?.page || idx}>
              <List>
                {page?.nfts.map((nft: NFTDTO) => (
                  <button
                    key={nft.meta?.address}
                    className="flex items-center gap-2 border-b border-b-black/5 px-4 py-3 last:border-b-0"
                    type="button"
                    onClick={() => onNFTSelect(nft)}
                  >
                    <AssetIcon className="h-[46px] w-[46px] rounded-xl" image={nft.meta?.image as string} />
                    <span className="text-base">{nft.meta?.name}</span>
                  </button>
                ))}
              </List>
              {LoaderComponent}
            </React.Fragment>
          ))}
      </Section>
    </Drawer>
  );
};
