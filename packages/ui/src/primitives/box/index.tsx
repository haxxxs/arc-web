import React from "react";
import { cn } from "@/utils/cn";

interface BoxProps {
  className?: string;
  children: React.ReactNode;
}

export const Box: React.FC<BoxProps> = ({ className, children }) => {
  return (
    <div className={cn("bg-background-secondary rounded-2xl my-2", className)}>
      {children}
    </div>
  )
}
