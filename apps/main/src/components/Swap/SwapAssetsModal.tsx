import { type FC } from "react";

import { useTranslation } from "@arc/i18n";
import { Drawer } from "@arc/ui/drawer";
import { Image } from "@arc/ui/image";
import { ListItem } from "@arc/ui/list-item";
import { SearchBlock } from "@arc/ui/search-block";

import { type TitanAsset } from "@/hooks/useSwapAssets";
import { formatCurrency, formatFromNano, formatTokenValue } from "@/utils/format";

interface SwapAssetsModalProps {
  isModalOpen: boolean;
  searchValue: string;
  filteredModalAssets?: TitanAsset[];

  handleModalClose: () => void;
  onSearchChange: (v: string) => void;
  setAssetAddress: (address: string) => void;
}

export const SwapAssetsModal: FC<SwapAssetsModalProps> = ({
  isModalOpen,
  searchValue,
  filteredModalAssets,
  handleModalClose,
  onSearchChange,
  setAssetAddress,
}) => {
  const { t } = useTranslation("swap");

  return (
    <Drawer height="full" isBorderHidden isOpen={isModalOpen} title={t("SELECT_TOKEN")} onClose={handleModalClose}>
      <div className="flex h-full flex-col p-4">
        <SearchBlock value={searchValue} onChange={onSearchChange} />
        <div className="-mx-4 my-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
        <div className="overflow-hidden overflow-y-auto">
          {filteredModalAssets?.map((asset: TitanAsset) => (
            <div key={asset.address} className="bg-background-secondary my-2 mb-4 rounded-2xl">
              <ListItem
                leftBottomText={`$ ${formatCurrency(Number(asset.priceUsd))}`}
                leftIcon={<Image alt={asset.name || ""} className="h-11 w-11 rounded-full" src={asset.image || ""} />}
                leftTopText={<p className="words-break break-all font-medium">{asset.name}</p>}
                rightBottomText={`$ ${formatCurrency(Number(asset.priceUsd) * Number(formatFromNano(asset.balance, asset.decimals)))}`}
                rightTopText={
                  <p className="font-medium">
                    {formatTokenValue(Number(formatFromNano(asset.balance, asset.decimals)))}
                  </p>
                }
                withSeparator
                onClick={() => setAssetAddress(asset.address)}
              />
            </div>
          ))}
        </div>
      </div>
    </Drawer>
  );
};
