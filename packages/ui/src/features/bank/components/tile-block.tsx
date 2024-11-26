import React from "react";

import { cn } from "@/utils/cn";

interface TileBlockProps {
  title: string;
  className?: string;
  children?: React.ReactNode;
}

const TileBlock = ({ title, children, className }: TileBlockProps) => (
  <div className={cn("bg-background-secondary rounded-xl p-4", className)}>
    <div className="text-title-2 text-left font-medium">{title}</div>
    {children}
  </div>
);

export default TileBlock;
