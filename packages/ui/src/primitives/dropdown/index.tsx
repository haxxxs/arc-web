import React from "react";

import { useOutsideClick } from "@/hooks/useOutsideClick";
import { cn } from "@/utils/cn";

import { List } from "../list";
import SelectButton from "../select-button";

interface DropdownProps {
  onClick: () => void;
  onBlur: () => void;
  placehodler?: string;
  className?: string;
  children: React.ReactNode;
  isOpen: boolean;
}

export const Dropdown: React.FC<DropdownProps> = ({ placehodler, className, isOpen, onClick, onBlur, children }) => {
  const ref = useOutsideClick<HTMLDivElement>(onBlur);

  return (
    <div className="relative">
      <SelectButton onClick={onClick} className="text-accent">
        {placehodler || "Select"}
      </SelectButton>
      {isOpen && (
        <List className={cn("absolute w-auto", className)} ref={ref}>
          {children}
        </List>
      )}
    </div>
  );
};
