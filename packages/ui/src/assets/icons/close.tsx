import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const CloseIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} height="16" viewBox="0 0 16 16" width="16">
    <path d="M4 12L12 4" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 12L4 4" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
