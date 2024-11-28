import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const GlobalIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} fill="none" height="16" viewBox="0 0 16 16" width="16">
    <path
      d="M8.00004 14.6668C11.6819 14.6668 14.6667 11.6821 14.6667 8.00016C14.6667 4.31826 11.6819 1.3335 8.00004 1.3335C4.31814 1.3335 1.33337 4.31826 1.33337 8.00016C1.33337 11.6821 4.31814 14.6668 8.00004 14.6668Z"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.33336 2H6.00002C4.70002 5.89333 4.70002 10.1067 6.00002 14H5.33336"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M10 2C11.3 5.89333 11.3 10.1067 10 14" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M2 10.6667V10C5.89333 11.3 10.1067 11.3 14 10V10.6667"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2 5.9999C5.89333 4.6999 10.1067 4.6999 14 5.9999"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
