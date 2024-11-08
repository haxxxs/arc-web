import type { SvgProps } from "@/utils/svg-wrapper";

import React, { useId } from "react";

import { Svg } from "@/utils/svg-wrapper";

export const LoaderIcon: React.FC<SvgProps> = ({ className, width = 16, height = 16 }) => {
  const id = useId();

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" className={className}>
      <g clip-path={`url(#${id})`}>
        <circle cx="8" cy="8" r="6.5" stroke="black" stroke-opacity="0.04" strokeWidth="3" />
        <path
          d="M14.5 8C14.5 9.14099 14.1997 10.2619 13.6292 11.25C13.0587 12.2381 12.2381 13.0587 11.25 13.6292C10.2619 14.1997 9.14099 14.5 8 14.5C6.85901 14.5 5.73812 14.1997 4.75 13.6292C3.76187 13.0587 2.94133 12.2381 2.37083 11.25C1.80034 10.2619 1.5 9.14099 1.5 8C1.5 6.85901 1.80034 5.73812 2.37084 4.75C2.94133 3.76187 3.76188 2.94133 4.75 2.37083"
          stroke="inherit"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id={id}>
          <rect width="16" height="16" fill="white" />
        </clipPath>
      </defs>
    </Svg>
  );
};
