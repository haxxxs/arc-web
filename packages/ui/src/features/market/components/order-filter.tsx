import React from "react";

import { ArrowDropdownIcon } from "@/assets/icons/arrow-dropdown";
import { Box } from "@/features/market/components/box";
import { cn } from "@/utils/cn";

interface OrderFilterProps {
  title?: string;
  value?: string;
  onClick?: () => void;
  withIcon?: boolean;
  className?: string;
  children?: React.ReactNode;
  disabled?: boolean;
}

export const OrderFilter: React.FC<OrderFilterProps> = ({
  title,
  value,
  onClick,
  withIcon,
  className,
  disabled,
  children,
}) => {
  const clickHandler = () => {
    if (disabled) {
      return;
    }

    if (onClick) {
      onClick();
    }
  };

  return (
    <Box className={cn("pb-1 pl-3 pr-2 pt-1.5", className)} onClick={clickHandler}>
      <div className="flex items-center gap-2">
        <div className="flex flex-col gap-0">
          <div className="text-text-secondary text-caption-3">{title}</div>
          <div className="text-base">
            {value}
            {children}
          </div>
        </div>
        {withIcon && (
          <div>
            <ArrowDropdownIcon className="stroke-current" />
          </div>
        )}
      </div>
    </Box>
  );
};
