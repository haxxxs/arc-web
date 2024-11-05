import React from "react";

import { ArrowDropdownIcon } from "@/assets/icons/arrow-dropdown";
import { cn } from "@/utils/cn";

interface SelectButtonPropsInterface {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  placeHolder?: string;
}

const SelectButton = ({ onClick, children, className, placeHolder }: SelectButtonPropsInterface) => {
  return (
    <button onClick={onClick} className={cn("flex items-center gap-1", className)}>
      {children || <span className="text-text-secondary capitalize">{placeHolder}</span>}
      <ArrowDropdownIcon className="stroke-accent" />
    </button>
  );
};

export default SelectButton;
