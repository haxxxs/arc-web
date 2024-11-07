import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const ArrowCircleDown2Icon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} fill="none" height="24" viewBox="0 0 24 24" width="24">
    <path
      d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zM12 8.5v6"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path d="M9 12.5l3 3 3-3" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
  </Svg>
);
