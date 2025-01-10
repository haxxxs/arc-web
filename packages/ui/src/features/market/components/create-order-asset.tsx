import { useTranslation } from "@arc/i18n";

import { Box } from "@/features/market/components/box";

import { type CoinDTO } from "../types";
import { AssetIcon } from "./asset-icon";

interface CreateOrderAssetProps {
  asset: CoinDTO;
  assetTokenInput: React.ReactNode;
  amount: string | number;
}

export const CreateOrderAsset: React.FC<CreateOrderAssetProps> = ({ asset, assetTokenInput, amount }) => {
  const { t } = useTranslation("market");

  return (
    <Box>
      <div className="flex grow items-center gap-3 border-b border-black/5 px-4 py-3">
        <AssetIcon
          className="h-[46px] w-[46px] rounded-full"
          image={asset?.meta?.image}
          imageData={asset?.meta?.imageData}
        />
        <div className="text-title-2 grow text-nowrap">{asset?.meta?.symbol || asset.meta?.name}</div>
        <div className="text-text-secondary">{assetTokenInput}</div>
      </div>
      <div className="flex grow items-center justify-between px-4 py-3 text-base">
        <div>{t("ORDER.YOUR_BALANCE")}</div>
        <div>{amount}</div>
      </div>
    </Box>
  );
};
