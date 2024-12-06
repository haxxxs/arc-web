import { List } from "@/primitives/list";

import { type NFTDTO } from "../types";
import { AssetIcon } from "./asset-icon";

interface CreateOrderNFTProps {
  asset: NFTDTO;
}

export const CreateOrderNFT: React.FC<CreateOrderNFTProps> = ({ asset }) => (
  <List>
    <div className="flex grow items-center gap-3 px-4 py-3">
      <AssetIcon
        className="h-[46px] w-[46px] rounded-xl"
        image={asset?.meta?.image}
        imageData={asset?.meta?.imageData}
      />
      <div className="text-title-2 grow text-nowrap">{asset?.meta?.symbol || asset.meta?.name}</div>
    </div>
  </List>
);
