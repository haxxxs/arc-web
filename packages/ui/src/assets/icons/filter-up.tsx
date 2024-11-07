import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const FilterUpIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} fill="none" height="40" viewBox="0 0 40 40" width="40">
    <circle fill="#07ACFF" />
    <path d="M11 15H29" stroke="inherit" strokeLinecap="round" strokeWidth="1.5" />
    <path d="M14 20H26" stroke="inherit" strokeLinecap="round" strokeWidth="1.5" />
    <path d="M18 25H22" stroke="inherit" strokeLinecap="round" strokeWidth="1.5" />
    <path d="M27 29V23L25 25" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    <path d="M27 23L29 25" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
  </Svg>
);
