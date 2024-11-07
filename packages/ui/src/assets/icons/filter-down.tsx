import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const FilterDownIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} fill="none" height="40" viewBox="0 0 40 40" width="40">
    <path d="M11 15H29" stroke="inherit" strokeLinecap="round" strokeWidth="1.5" />
    <path d="M14 20H26" stroke="inherit" strokeLinecap="round" strokeWidth="1.5" />
    <path d="M18 25H22" stroke="inherit" strokeLinecap="round" strokeWidth="1.5" />
    <path d="M27 23V29L25 27" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    <path d="M27 29L29 27" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
  </Svg>
);
