import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const PlusIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} height="12" viewBox="0 0 12 12" width="12">
    <path d="M2 6H10" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    <path d="M6 10V2" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
  </Svg>
);
