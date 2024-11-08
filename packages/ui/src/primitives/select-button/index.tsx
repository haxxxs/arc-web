import React from "react";

import { ArrowDropdownIcon } from "@/assets/icons/arrow-dropdown";
import { cn } from "@/utils/cn";

interface SelectButtonPropsInterface {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  placeholder?: string;
}

const SelectButton = ({ onClick, children, className, placeholder }: SelectButtonPropsInterface) => (
  <button className={cn("flex items-center gap-1", className)} type="button" onClick={onClick}>
    {children || <span className="text-text-secondary capitalize">{placeholder}</span>}
    <ArrowDropdownIcon className="stroke-accent" />
  </button>
);

export default SelectButton;
