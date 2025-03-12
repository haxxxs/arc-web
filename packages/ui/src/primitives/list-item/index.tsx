import type { VariantProps } from "class-variance-authority";

import React from "react";

import { cva } from "class-variance-authority";

import { cn } from "@/utils/cn";

const listItemVariants = cva("bg-background-secondary flex items-center justify-between rounded-2xl px-4 py-3", {
  variants: {
    fullWidth: {
      true: "w-full",
      false: "w-auto",
    },
    gap: {
      true: "gap-4",
      false: "gap-2",
    },
  },
  defaultVariants: {
    fullWidth: true,
    gap: true,
  },
});

interface ListItemProps extends VariantProps<typeof listItemVariants> {
  className?: string;
  fullWidth?: boolean;
  gap?: boolean;
  leftBottomText?: React.ReactNode;
  leftIcon?: React.ReactNode;
  leftIconClassName?: string;
  leftTopText?: React.ReactNode;
  rightBottomText?: React.ReactNode;
  rightIcon?: React.ReactNode;
  rightIconClassName?: string;
  rightTopText?: React.ReactNode;
  withSeparator?: boolean;
  onClick?: () => void;
}

export const ListItem: React.FC<ListItemProps> = ({
  className,
  fullWidth,
  gap,
  leftBottomText,
  leftIcon,
  leftIconClassName,
  leftTopText,
  rightBottomText,
  rightIcon,
  rightIconClassName,
  rightTopText,
  withSeparator,
  onClick,
}) => {
  const [touchStartY, setTouchStartY] = React.useState<number | null>(null);
  const [touchStartX, setTouchStartX] = React.useState<number | null>(null);
  const [isTouchMove, setIsTouchMove] = React.useState(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches && e.touches.length > 0) {
      const touch = e.touches[0]!;
      setTouchStartY(touch.clientY);
      setTouchStartX(touch.clientX);
    }
    setIsTouchMove(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartY || !touchStartX) return;
    
    if (e.touches && e.touches.length > 0) {
      const touch = e.touches[0]!;
      const touchY = touch.clientY;
      const touchX = touch.clientX;
      const yDiff = Math.abs(touchY - touchStartY);
      const xDiff = Math.abs(touchX - touchStartX);
      
      if (yDiff > 5 || xDiff > 5) {
        setIsTouchMove(true);
      }
    }
  };

  const handleTouchEnd = () => {
    if (!isTouchMove && onClick) {
      onClick();
    }
    
    setTouchStartY(null);
    setTouchStartX(null);
    setIsTouchMove(false);
  };

  return (
    <div
      className={cn(
        listItemVariants({ fullWidth, gap }),
        withSeparator &&
          "focus:bg-background-secondary/70 rounded-b-none border-b border-black/5 last:rounded-b-2xl last:border-b-0 focus:outline-none dark:border-white/5",
        className,
      )}
      role="button"
      tabIndex={0}
      onClick={(e) => {
        if (onClick && e.type === 'click') {
          onClick();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          onClick?.();
        }
      }}
      onTouchEnd={handleTouchEnd}
      onTouchMove={handleTouchMove}
      onTouchStart={handleTouchStart}
    >
      <div className="flex items-center gap-3">
        {!!leftIcon && <div className={cn("flex-shrink-0", leftIconClassName)}>{leftIcon}</div>}

        <div className="flex flex-col gap-0.5 text-left">
          {!!leftTopText && <span className="text-text text-headline">{leftTopText}</span>}

          {!!leftBottomText && <span className="text-text-secondary text-subhead">{leftBottomText}</span>}
        </div>
      </div>
      <div className="flex items-center gap-3">
        {(!!rightTopText || !!rightBottomText) && (
          <div className="flex flex-col gap-0.5 text-right">
            {!!rightTopText && <span className="text-text text-headline">{rightTopText}</span>}

            {!!rightBottomText && <span className="text-text-secondary text-subhead">{rightBottomText}</span>}
          </div>
        )}

        {rightIcon && <div className={cn("flex-shrink-0", rightIconClassName)}>{rightIcon}</div>}
      </div>
    </div>
  );
};
