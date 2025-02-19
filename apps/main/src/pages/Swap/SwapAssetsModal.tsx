import type { FC } from "react";

import { memo, useMemo, useState } from "react";

import { useTranslation } from "@arc/i18n";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { sleep } from "@arc/shared/utils/sleep";
import { Drawer } from "@arc/ui/drawer";
import { Image } from "@arc/ui/image";
import { ListItem } from "@arc/ui/list-item";
import { SearchBlock } from "@arc/ui/search-block";

interface SwapAsset {
  address: string;
  decimals: number;
  name: string;
  symbol: string;
  image: string;
  price: string;
  balance: number;
  type: "native" | "jetton";
  amountInDollars: number;
}

interface SwapAssetsModalProps {
  isModalOpen: boolean;
  assetsList?: SwapAsset[];

  handleModalClose: () => void;
  setAssetAddress: (address: string) => void;
}

export const SwapAssetsModal: FC<SwapAssetsModalProps> = memo(
  ({ isModalOpen, assetsList, handleModalClose, setAssetAddress }) => {
    const { formatCurrency, formatTokenValue } = useFormatter();
    const { t } = useTranslation("swap");

    const [searchValue, setSearchValue] = useState<string>("");

    const onClose = async () => {
      handleModalClose();
      await sleep(600);
      setSearchValue("");
    };

    const onAssetClick = (address: string) => {
      setSearchValue("");
      setAssetAddress(address);
    };

    const filteredModalAssets = useMemo(() => {
      if (!searchValue) return assetsList;

      return assetsList?.filter(
        (asset) =>
          asset.name.toLowerCase().includes(searchValue.toLowerCase()) ||
          asset.symbol.toLowerCase().includes(searchValue.toLowerCase()),
      );
    }, [searchValue, assetsList]);

    return (
      <Drawer height="full" isBorderHidden isOpen={isModalOpen} title={t("SELECT_TOKEN")} onClose={onClose}>
        <div className="flex h-full flex-col p-4">
          <SearchBlock value={searchValue} onChange={setSearchValue} />
          <div className="-mx-4 my-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
          <div className="overflow-hidden overflow-y-auto">
            {filteredModalAssets?.map((asset: SwapAsset) => (
              <div key={asset.address} className="bg-background-secondary my-2 mb-4 rounded-2xl">
                <ListItem
                  leftBottomText={`$ ${formatCurrency(Number(asset.price))}`}
                  leftIcon={<Image alt={asset.name || ""} className="h-11 w-11 rounded-full" src={asset.image || ""} />}
                  leftTopText={<p className="words-break break-all font-medium">{asset.symbol}</p>}
                  rightBottomText={`$ ${formatCurrency(Number(asset.amountInDollars))}`}
                  rightTopText={<p className="font-medium">{formatTokenValue(Number(asset.balance))}</p>}
                  withSeparator
                  onClick={() => onAssetClick(asset.address)}
                />
              </div>
            ))}
          </div>
        </div>
      </Drawer>
    );
  },
);

SwapAssetsModal.displayName = "SwapAssetsModal";
