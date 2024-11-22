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
      <SelectButton className="text-accent" onClick={onClick}>
        {placehodler || "Select"}
      </SelectButton>
      {isOpen && (
        <List ref={ref} className={cn("absolute w-auto", className)}>
          {children}
        </List>
      )}
    </div>
  );
};
