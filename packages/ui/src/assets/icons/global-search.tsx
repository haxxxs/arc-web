import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const GlobalSearchIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} fill="none" height="24" viewBox="0 0 25 24" width="25">
    <path
      d="M22.5 12C22.5 6.48 18.02 2 12.5 2C6.98 2 2.5 6.48 2.5 12C2.5 17.52 6.98 22 12.5 22"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path
      d="M8.49961 3H9.49961C7.54961 8.84 7.54961 15.16 9.49961 21H8.49961"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path
      d="M15.5 3C16.47 5.92 16.96 8.96 16.96 12"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path
      d="M3.5 16V15C6.42 15.97 9.46 16.46 12.5 16.46"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path
      d="M3.5 8.99961C9.34 7.04961 15.66 7.04961 21.5 8.99961"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path
      d="M18.7 21.4C20.4673 21.4 21.9 19.9673 21.9 18.2C21.9 16.4327 20.4673 15 18.7 15C16.9327 15 15.5 16.4327 15.5 18.2C15.5 19.9673 16.9327 21.4 18.7 21.4Z"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path d="M22.5 22L21.5 21" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
  </Svg>
);
