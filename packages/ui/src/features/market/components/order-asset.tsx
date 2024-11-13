import React from "react";

interface OrderAssetProps {
  image?: string;
  imageData?: string;
  name?: string;
  symbol?: string;
  value: string;
  icon?: React.ReactNode;
}

export const OrderAsset: React.FC<OrderAssetProps> = ({ image, imageData, name, symbol, value, icon }) => {
  return (
    <div className="flex items-center gap-2">
      <img
        src={(image && image.toString()) || (imageData && `data:image/png;base64, ${imageData}`)}
        alt={name}
        className="h-8 w-8 rounded-2xl"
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
};
