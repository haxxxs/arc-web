import type { Asset, AssetType, SelectedAsset } from "./types";

import React, { useEffect, useMemo, useState } from "react";

import { useTranslation } from "@arc/i18n";

import { Drawer } from "@/primitives/drawer";
import { Image } from "@/primitives/image";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";
import { SearchBlock } from "@/primitives/search-block";
import { Section } from "@/primitives/section";
import { cn } from "@/utils/cn";

import { AssetTypes } from "./types";

interface AssetsModalProps {
  mode?: AssetType[];
  showResetButton?: boolean;
  jettonsList: Asset[];
  nftsList?: React.ReactNode;

  isOpen: boolean;
  title: string;

  onAssetSelect: (asset: SelectedAsset | null) => void;
  onClose: () => void;
}

export const AssetsModal: React.FC<AssetsModalProps> = ({
  mode = [AssetTypes.JETTON],
  showResetButton,
  jettonsList,
  nftsList,

  isOpen,
  title,

  onAssetSelect,
  onClose,
}) => {
  const { t } = useTranslation();

  const [searchValue, setSearchValue] = useState<string>("");
  const [currentTab, setCurrentTab] = useState<string>("Tokens");

  useEffect(() => {
    if (!isOpen) {
      setSearchValue("");
      setCurrentTab("Tokens");
    }
  }, [isOpen]);

  const tabs = useMemo(() => {
    if (!mode.length) {
      throw new Error("Mode is required");
    }

    const tabsArray = [];

    if (mode.includes(AssetTypes.JETTON)) tabsArray.push("Tokens");
    if (mode.includes(AssetTypes.NFT)) tabsArray.push("NFT");

    return tabsArray;
  }, [mode]);

  const handleTabClick = (tab: string) => {
    if (currentTab === tab) {
      return;
    }

    setCurrentTab(tab);
    setSearchValue("");
  };

  const filteredJettons = jettonsList.filter((asset) => asset?.name?.toLowerCase().startsWith(searchValue.toLowerCase()));

  return (
    <Drawer height="full" isOpen={isOpen} title={title} onClose={onClose}>
      <Section className="m-4">
        <SearchBlock value={searchValue} onChange={setSearchValue} />

        <div className="-mx-4 my-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />

        <div className="text-title-2 my-4 flex items-end gap-3">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={cn("text-title-1", { "text-text-secondary order-2": currentTab !== tab })}
              type="button"
              onClick={() => handleTabClick(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* TODO: привести к единому виду, лучше спланировать архитектуру, чтобы была возможно масщтабируемость теоретическая (поудмат ьнужна ли она тут вообще */}
        {currentTab === "NFT" && nftsList}

        {/* TODO: тут формат рендера должен быть как у нфт -- либо внещний либо прям тут */}
        {currentTab === "Tokens" && (
          <List>
            {showResetButton && (
              <ListItem
                className="text-accent flex items-center gap-2 border-b border-b-black/5 px-4 py-3 text-base"
                leftTopText={<span className="text-accent text-base">{t("ASSETS.CLEAR_FILTER")}</span>}
                withSeparator
                onClick={() => onAssetSelect(null)}
              />
            )}

            {filteredJettons.map((asset) => (
              <ListItem
                key={asset.address}
                className="flex items-center gap-2 border-b border-b-black/5 px-4 py-3 last:border-b-0"
                leftBottomText={asset.description}
                leftIcon={
                  <Image
                    alt={asset.name}
                    className={
                      asset.type === AssetTypes.JETTON ? "h-8 w-8 rounded-full" : "h-[46px] w-[46px] rounded-xl"
                    }
                    src={asset.image}
                  />
                }
                leftTopText={<span className="text-base">{asset.name}</span>}
                withSeparator
                onClick={() => onAssetSelect(asset)}
              />
            ))}
          </List>
        )}
      </Section>
    </Drawer>
  );
};
