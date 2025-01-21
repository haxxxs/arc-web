import React from "react";

import { Image } from "@/primitives/image";
import { getImageUrl } from "@/utils/get-image-url";

export const AssetIcon: React.FC<{ image?: string; className: string }> = ({ image, className }) => (
  <Image alt="" className={className} src={getImageUrl(image)} />
);
