import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const ScannerIcon: React.FC<SvgProps> = ({ className, onClick }) => (
  <Svg className={className} height="24" viewBox="0 0 24 24" width="24" onClick={onClick}>
    <path
      d="M2 9L2 7C2 4 4 2 7 2L17 2C20 2 22 4 22 7V9"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeMiterlimit="10"
      strokeWidth="1.5"
    />
    <path
      d="M2 15L2 17C2 20 4 22 7 22L17 22C20 22 22 20 22 17V15"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeMiterlimit="10"
      strokeWidth="1.5"
    />
    <path
      d="M2 12L22 12"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeMiterlimit="10"
      strokeWidth="1.5"
    />
  </Svg>
);
