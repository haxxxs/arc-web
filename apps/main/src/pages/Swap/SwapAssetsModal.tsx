import type { FC } from "react";
import type { VirtuosoHandle } from "react-virtuoso";

import { memo, useMemo, useRef, useState } from "react";
import { Virtuoso } from "react-virtuoso";

import { useTranslation } from "@arc/i18n";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { isSameAddress } from "@arc/shared/utils/isSameAddress";
import { isValidAddress } from "@arc/shared/utils/isValidAddress";
import { sleep } from "@arc/shared/utils/sleep";
import { Drawer } from "@arc/ui/drawer";
import { Image } from "@arc/ui/image";
import { ListItem } from "@arc/ui/list-item";
import { SearchBlock } from "@arc/ui/search-block";
import { VerifiedIcon } from "@arc/ui/icons/verified";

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
  verified?: boolean;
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

    const virtuoso = useRef<VirtuosoHandle>(null);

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

      if (virtuoso.current) {
        virtuoso.current.scrollToIndex({
          index: 0,
          align: "start",
          behavior: "auto",
        });
      }

      if (isValidAddress(searchValue)) {
        return assetsList?.filter((asset) => isSameAddress(asset.address, searchValue));
      }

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
          <div className="h-full overflow-hidden overflow-y-auto">
            <Virtuoso
              ref={virtuoso}
              data={filteredModalAssets}
              // eslint-disable-next-line react/no-unstable-nested-components
              itemContent={(_index, asset: SwapAsset) => (
                <div key={asset.address} className="bg-background-secondary my-2 mb-4 rounded-2xl">
                  <ListItem
                    leftBottomText={`$ ${formatCurrency(Number(asset.price))}`}
                    leftIcon={
                      <Image alt={asset.name || ""} className="h-11 w-11 rounded-full" src={asset.image || ""} />
                    }
                    leftTopText={
                      <div className="flex items-center gap-1">
                        <p className="words-break break-all font-medium">{asset.symbol}</p>
                        {asset.verified && <VerifiedIcon className="h-4 w-4 text-primary" />}
                      </div>
                    }
                    rightBottomText={`$ ${formatCurrency(Number(asset.amountInDollars))}`}
                    rightTopText={<p className="font-medium">{formatTokenValue(Number(asset.balance))}</p>}
                    withSeparator
                    onClick={() => onAssetClick(asset.address)}
                  />
                </div>
              )}
              style={{ height: "100%" }}
            />
          </div>
        </div>
      </Drawer>
    );
  },
);

SwapAssetsModal.displayName = "SwapAssetsModal";
