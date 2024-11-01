import React from "react";
import { List } from "../list";
import SelectButton from "../select-button";
import { cn } from "@/utils/cn";

interface DropDownProps {
  onClick: () => void;
  placeHodler?: string;
  className?: string;
  children: React.ReactNode;
  isOpen: boolean;
};

export const DropDown: React.FC<DropDownProps> = ({
  placeHodler,
  className,
  isOpen,
  onClick,
  children,
}) => {
  return (
    <div className="relative">
      <SelectButton onClick={onClick} className="text-accent">{placeHodler || "Select"}</SelectButton>
      {isOpen && (
        <List className={cn("absolute w-auto", className)}>
          {children}
        </List>
      )}
    </div>
  );
};
