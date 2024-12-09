import { Box } from "@/primitives/box";

import { type CoinDTO } from "../types";
import { AssetIcon } from "./asset-icon";

interface CreateOrderAssetProps {
  asset: CoinDTO;
  translate: (key: string, options?: Record<string, unknown>) => string;
  assetTokenInput: React.ReactNode;
  amount: string | number;
}

export const CreateOrderAsset: React.FC<CreateOrderAssetProps> = ({ asset, translate, assetTokenInput, amount }) => (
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
      <div>{translate("MARKET.ORDER.YOUR_BALANCE")}</div>
      <div>{amount}</div>
    </div>
  </Box>
);
