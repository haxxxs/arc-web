import { cn } from "@/utils/cn";
import React from "react";

interface DropDownItemProps {
  keyParam: string | number;
  value: string;
  onClick: (k: string | number) => void;
  isChecked?: boolean;
  className?: string;
}

export const DropDownItem: React.FC<DropDownItemProps> = ({ keyParam, value, isChecked, className, onClick }) => {
  return (
    <div
      className={cn(
        "px-4 py-2 items-center gap-2 relative pl-8",
        "focus:bg-background-secondary/70 rounded-b-none border-b border-black/5 last:rounded-b-2xl last:border-b-0 focus:outline-none dark:border-white/5",
        isChecked && "before:absolute before:border-r-2 before:content-[''] before:w-[6px] before:h-3", 
        isChecked && "before:rotate-[40deg] before:left-4 before:top-3 before:bottom-0 before:border-b-2",
        isChecked && "before:border-b-text before:border-r-text",
        className
      )}
      onClick={() => onClick(keyParam)}
    >
      {value}
    </div>
  )
}