import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const LinearArrow3: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} fill="none" height="17" viewBox="0 0 16 17" width="16">
    <path
      d="M6.96684 4.7417L4.48682 2.26172L2.00684 4.7417"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path
      d="M4.4873 14.2617L4.4873 2.26172"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path
      d="M9.0332 11.7812L11.5132 14.2612L13.9932 11.7812"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path
      d="M11.5137 2.26172L11.5137 14.2617"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
  </Svg>
);
