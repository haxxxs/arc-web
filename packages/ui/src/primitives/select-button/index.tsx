import React from "react";

import { ArrowDropdownIcon } from "@/assets/icons/arrow-dropdown";
import { cn } from "@/utils/cn";

import { Skeleton } from "../skeleton";

interface SelectButtonPropsInterface {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  placeholder?: string;
  isLoading?: boolean;
  isError?: boolean;
}

const SelectButton = ({
  onClick,
  children,
  className,
  placeholder,
  isLoading = false,
  isError = false,
}: SelectButtonPropsInterface) =>
  isLoading ? (
    <Skeleton className="w-20" size="headline" />
  ) : (
    <button
      className={cn("flex items-center gap-1", className, { "text-negative": isError })}
      type="button"
      onClick={onClick}
    >
      {children || placeholder}
      <ArrowDropdownIcon className={cn("stroke-accent", { "stroke-negative": isError })} />
    </button>
  );

export default SelectButton;
