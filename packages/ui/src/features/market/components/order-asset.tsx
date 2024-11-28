import React from "react";

import { getImageUrl } from "@/utils/get-image-url";

interface OrderAssetProps {
  image?: string;
  imageData?: string;
  name?: string;
  symbol?: string;
  value: string;
  icon?: React.ReactNode;
}

export const OrderAsset: React.FC<OrderAssetProps> = ({ image, imageData, name, symbol, value, icon }) => (
  <div className="flex items-center gap-2">
    <img
      alt={name}
      className="h-8 w-8 rounded-2xl"
      src={(image && getImageUrl(image)) || (imageData && `data:image/png;base64, ${imageData}`)}
    />
    <div className="flex grow items-end gap-1">
      <div className="flex items-center gap-1">
        {icon}
        {value}
      </div>
      <div className="text-text-secondary text-caption-3 mb-[1px]">{symbol}</div>
    </div>
  </div>
);
