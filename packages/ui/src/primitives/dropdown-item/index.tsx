import React from "react";

import { cn } from "@/utils/cn";

interface DropdownItemProps {
  label: string;
  value: string | number;
  onClick: (i: string | number) => void;
  isChecked?: boolean;
  className?: string;
}

export const DropdownItem: React.FC<DropdownItemProps> = ({ label, value, isChecked, className, onClick }) => {
  const clickHandler = () => {
    onClick(value);
  };

  return (
    <div
      aria-selected={isChecked}
      className={cn(
        "relative items-center gap-2 px-4 py-2 pl-8",
        "focus:bg-background-secondary/70 rounded-b-none border-b border-black/5 last:rounded-b-2xl last:border-b-0 focus:outline-none dark:border-white/5",
        isChecked && "before:absolute before:h-3 before:w-[6px] before:border-r-2 before:content-['']",
        isChecked && "before:bottom-0 before:left-4 before:top-3 before:rotate-[40deg] before:border-b-2",
        isChecked && "before:border-b-text before:border-r-text",
        className,
      )}
      role="option"
      tabIndex={0}
      onClick={clickHandler}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          clickHandler();
        }
      }}
    >
      {label}
    </div>
  );
};
