import React from "react";

import { getImageUrl } from "@/utils/get-image-url";

export const AssetIcon: React.FC<{ image?: string; imageData?: string; className: string }> = ({
  imageData,
  image,
  className,
}) => (
  <img
    alt=""
    className={className}
    src={(image && getImageUrl(image)) || (imageData && `data:image/png;base64, ${imageData}`) || undefined}
  />
);
