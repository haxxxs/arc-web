import React from "react";

import { Box } from "@/features/market/components/box";
import { List } from "@/primitives/list";
import { SearchBlock } from "@/primitives/search-block";
import { Section } from "@/primitives/section";
import { cn } from "@/utils/cn";

import { AssetIcon } from "../market/components/asset-icon";
import { type InfiniteData, type NFTDTO, type NFTsDTO } from "../market/types";

type TabType = "Assets" | "NFT";

interface AssetsPageProps {
  assetsList?: React.ReactNode;
  tabs: TabType[];
  searchValue?: string;
  onSearchChange: (v: string) => void;
  onTabClick: (tab: TabType) => void;
  onNFTClick: (nft: NFTDTO) => void;
  currentTab: string;
  walletNFTs?: InfiniteData<NFTsDTO | undefined, unknown>;
  loaderComponent?: React.ReactNode;
}

// TODO: MOVE TO APPS/MAIN

export const AssetsPage: React.FC<AssetsPageProps> = ({
  assetsList,
  walletNFTs,
  tabs,
  searchValue,
  currentTab,
  onSearchChange,
  onTabClick,
  onNFTClick,
  loaderComponent: LoaderComponent,
}) => (
  <Section className="mt-4">
    <SearchBlock value={searchValue} onChange={onSearchChange} />
    {tabs.length && (
      <div className="my-2 mt-4 flex items-end gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={cn("text-title-1", { "text-title-2 text-text-secondary": currentTab !== tab })}
            type="button"
            onClick={() => onTabClick(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
    )}
    {assetsList}
    {walletNFTs && (
      <>
        {walletNFTs?.pages.map((page, idx) => (
          <React.Fragment key={page?.page || idx}>
            <List>
              {page?.nfts.map((nft) => (
                <button
                  key={nft.meta?.address}
                  className="flex items-center gap-2 border-b border-b-black/5 px-4 py-3 last:border-b-0"
                  type="button"
                  onClick={() => onNFTClick(nft)}
                >
                  <AssetIcon className="h-[46px] w-[46px] rounded-xl" image={nft.meta?.image as string} />
                  <span className="text-base">{nft.meta?.name}</span>
                </button>
              ))}
            </List>
          </React.Fragment>
        ))}
        {walletNFTs?.pages[0]?.nfts.length === 0 && (
          <Box className="text-text-secondary flex items-center justify-center px-3 py-20">No NFTs found</Box>
        )}
        {LoaderComponent}
      </>
    )}
  </Section>
);
