import { Box } from "@/primitives/box";
import { cn } from "@/utils/cn";

import { type NFTDTO } from "../types";
import { AssetIcon } from "./asset-icon";

interface CreateOrderNFTProps {
  asset: NFTDTO;
  className?: string;
}

export const CreateOrderNFT: React.FC<CreateOrderNFTProps> = ({ asset, className }) => (
  <Box>
    <div className={cn("flex grow items-center gap-3 px-4 py-3", className)}>
      <AssetIcon
        className="h-[46px] w-[46px] rounded-xl"
        image={asset?.meta?.image}
        imageData={asset?.meta?.imageData}
      />
      <div className="text-title-2 grow">{asset?.meta?.symbol || asset.meta?.name}</div>
    </div>
  </Box>
);
