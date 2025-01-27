import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const CongratsIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} fill="none" height="61" viewBox="0 0 61 61" width="61">
    <path d="M0.5 60.4949H60.5V0.494921H0.5V60.4949Z" fill="#B2B2B2"/>
  </Svg>
);