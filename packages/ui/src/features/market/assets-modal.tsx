import type { Asset, AssetType, SelectedAsset } from "./types";

import React, { useEffect, useMemo, useState } from "react";

import { useTranslation } from "@arc/i18n";

import { Drawer } from "@/primitives/drawer";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";
import { SearchBlock } from "@/primitives/search-block";
import { Section } from "@/primitives/section";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

import { AssetTypes } from "./types";

interface AssetsModalProps {
  mode?: AssetType[];
  showResetButton?: boolean;
  assets: Asset[];

  isOpen: boolean;
  title: string;
  loaderComponent?: React.ReactNode;

  onAssetSelect: (asset: SelectedAsset | null) => void;
  onClose: () => void;
}

export const AssetsModal: React.FC<AssetsModalProps> = ({
  mode = [AssetTypes.JETTON],
  showResetButton,
  assets,

  isOpen,
  title,
  loaderComponent: LoaderComponent,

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

  const filteredAssets = assets.filter(
    (asset) =>
      (currentTab === "Tokens" ? asset.type === AssetTypes.JETTON : asset.type === AssetTypes.NFT) &&
      asset.name.toLowerCase().startsWith(searchValue.toLowerCase()),
  );

  return (
    <Drawer height="full" isOpen={isOpen} title={title} onClose={onClose}>
      <Section className="mx-4 mt-4">
        <SearchBlock value={searchValue} onChange={setSearchValue} />

        <div className="my-2 flex items-end gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={cn("text-title-1", { "text-title-2 text-text-secondary order-2": currentTab !== tab })}
              type="button"
              onClick={() => handleTabClick(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <List>
          {showResetButton && (
            <ListItem
              className="text-accent flex items-center gap-2 border-b border-b-black/5 px-4 py-3 text-base"
              leftTopText={<span className="text-accent text-base">{t("ASSETS.CLEAR_FILTER")}</span>}
              onClick={() => onAssetSelect(null)}
            />
          )}

          {filteredAssets.map((asset) => (
            <ListItem
              key={asset.address}
              className="flex items-center gap-2 border-b border-b-black/5 px-4 py-3 last:border-b-0"
              leftBottomText={asset.description}
              leftIcon={
                <img
                  alt={asset.name}
                  className={asset.type === AssetTypes.JETTON ? "h-8 w-8 rounded-full" : "h-[46px] w-[46px] rounded-xl"}
                  src={(asset.image && getImageUrl(asset.image)) || undefined}
                />
              }
              leftTopText={<span className="text-base">{asset.name}</span>}
              onClick={() => onAssetSelect(asset)}
            />
          ))}
        </List>

        {LoaderComponent}
      </Section>
    </Drawer>
  );
};
