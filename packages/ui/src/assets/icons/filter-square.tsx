import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const FilterSquare: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} fill="none" height="40" viewBox="0 0 40 40" width="40">
    <path
      d="M16.16 14.6499L23.83 14.6499C24.47 14.6499 24.99 15.1699 24.99 15.8099V17.0899C24.99 17.5599 24.7 18.1399 24.41 18.4299L21.91 20.6399C21.56 20.9299 21.33 21.5099 21.33 21.9799V24.4799C21.33 24.8299 21.1 25.2899 20.81 25.4699L20 25.9799C19.24 26.4499 18.2 25.9199 18.2 24.9899V21.9099C18.2 21.4999 17.97 20.9799 17.73 20.6899L15.52 18.3599C15.23 18.0799 15 17.5499 15 17.1999V15.8699C15 15.1699 15.52 14.6499 16.16 14.6499Z"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeMiterlimit="10"
      strokeWidth="1.5"
    />
    <path
      d="M17 30L23 30C28 30 30 28 30 23L30 17C30 12 28 10 23 10H17C12 10 10 12 10 17V23C10 28 12 30 17 30Z"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
  </Svg>
);
