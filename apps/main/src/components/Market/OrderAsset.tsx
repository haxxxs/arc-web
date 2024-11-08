import React from "react";

import { CoinDTO } from "@/api/architecton/useWalletsInfo";

export const OrderAsset: React.FC<{ asset: CoinDTO; value: string }> = ({ asset, value }) => {
  return (
    <div className="flex items-center gap-2">
      <img
        src={asset.meta?.image || (asset.meta?.imageData && `data:image/png;base64, ${asset.meta?.imageData}`)}
        alt={asset.meta?.name}
        className="h-8 w-8 rounded-2xl"
      />
      <div className="asset-value grow">
        {value}
        <span className="asset-symbol text-text-secondary text-caption-3 pl-2 font-normal">{asset.meta?.symbol}</span>
      </div>
    </div>
  );
};
