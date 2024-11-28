import type { SvgProps } from "@/utils/svg-wrapper";

import React from "react";

import { Svg } from "@/utils/svg-wrapper";

export const TaskSquareIcon: React.FC<SvgProps> = ({ className }) => (
  <Svg className={className} height="24" viewBox="0 0 24 24" width="24">
    <path d="M12.6201 8.88H17.8701" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    <path
      d="M6.62988 8.88L7.37988 9.63L9.62988 7.38"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path d="M12.6201 15.88H17.8701" stroke="inherit" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    <path
      d="M6.62988 15.88L7.37988 16.63L9.62988 14.38"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
    <path
      d="M9.25 22H15.25C20.25 22 22.25 20 22.25 15V9C22.25 4 20.25 2 15.25 2H9.25C4.25 2 2.25 4 2.25 9V15C2.25 20 4.25 22 9.25 22Z"
      stroke="inherit"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    />
  </Svg>
);
