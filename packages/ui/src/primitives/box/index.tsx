import type { HTMLAttributes } from "react";

import React from "react";

import { cn } from "@/utils/cn";

interface BoxProps {
  className?: string;
  children?: React.ReactNode;
}

export const Box: React.FC<BoxProps & HTMLAttributes<HTMLDivElement>> = ({ className, children, ...divProps }) => (
  <div className={cn("bg-background-secondary my-2 rounded-2xl", className)} {...divProps}>
    {children}
  </div>
);
