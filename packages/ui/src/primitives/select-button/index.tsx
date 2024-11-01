import { ArrowDropDownIcon } from "@/assets/icons/arrow-dropdown";
import { cn } from "@/utils/cn";
import React from "react";

interface SelectButtonPropsInterface {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  placeHolder?: string;
}

const SelectButton = ({ onClick, children, className, placeHolder }: SelectButtonPropsInterface) => {
  return (
    <button onClick={onClick} className={cn("flex gap-1 items-center", className)}>
      {children || <span className="select-button-placeholder">{placeHolder}</span>}
      <ArrowDropDownIcon />
    </button>
  );
};

export default SelectButton;
