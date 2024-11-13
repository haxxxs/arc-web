import React from "react";

export const AssetIcon: React.FC<{ image: string | null; imageData: string | null; className: string }> = ({
  imageData,
  image,
  className,
}) => {
  return (
    <img
      src={image || (imageData && `data:image/png;base64, ${imageData}`) || undefined}
      alt=""
      className={className}
    />
  );
};
