import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const TonIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} height="24" viewBox="0 0 24 24" width="24">
    <path
      d="M19.8556 0.650024H4.14858C1.26059 0.650024 -0.56986 3.76534 0.883033 6.28369L10.5769 23.0859C11.2094 24.1829 12.7948 24.1829 13.4273 23.0859L23.1232 6.28369C24.5741 3.7693 22.7436 0.650024 19.8576 0.650024H19.8556ZM10.569 18.0472L8.45784 13.9613L3.36382 4.85057C3.02778 4.26743 3.44289 3.52023 4.14661 3.52023H10.567V18.0492L10.569 18.0472ZM20.6364 4.84859L15.5444 13.9633L13.4333 18.0472V3.51825H19.8537C20.5574 3.51825 20.9725 4.26546 20.6364 4.84859Z"
      fill="inherit"
    />
  </Svg>
);
