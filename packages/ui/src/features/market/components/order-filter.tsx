import React from "react";

import { ArrowDropdownIcon } from "@/assets/icons/arrow-dropdown";
import { Box } from "@/primitives/box";
import { cn } from "@/utils/cn";

interface OrderFilterProps {
  title: string;
  value?: string;
  onClick?: () => void;
  withIcon?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const OrderFilter: React.FC<OrderFilterProps> = ({ title, value, onClick, withIcon, className, children }) => {
  return (
    <Box onClick={onClick} className={cn("py-2 pl-3 pr-1", className)}>
      <div className="flex items-center gap-2">
        <div className="flex flex-col gap-0">
          <div className="text-text-secondary text-caption-3">{title}</div>
          <div className="text-base">
            {value}
            {children}
          </div>
        </div>
        {withIcon && (
          <div className="p2p-filter__block_icon">
            <ArrowDropdownIcon className="stroke-current" />
          </div>
        )}
      </div>
    </Box>
  );
};
