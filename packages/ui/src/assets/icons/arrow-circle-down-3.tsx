import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const ArrowCircleDown3Icon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} fill="none" height="25" viewBox="0 0 24 25" width="24">
    <path
      d="M8.46973 11.0017L11.9997 14.5217L15.5297 11.0017"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
  </Svg>
);
