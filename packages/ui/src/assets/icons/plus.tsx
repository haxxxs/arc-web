import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const PlusIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} width="12" height="12" viewBox="0 0 12 12">
    <path d="M2 6H10" stroke="inherit" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6 10V2" stroke="inherit" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
