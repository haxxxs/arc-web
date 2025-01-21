import React from "react";

import { cn } from "@/utils/cn";

type SectionProps = {
  children: React.ReactNode;
  title?: string | React.ReactNode;
  className?: string;
  rightButton?: string | React.ReactNode;
  leftIcon?: React.ReactNode;
  onRightButtonClick?: () => void;
  onClick?: () => void;
};

export const Section = ({
  children,
  title,
  rightButton,
  leftIcon,
  className,
  onRightButtonClick,
  onClick,
}: SectionProps) => (
  <section className={cn("mb-4 flex flex-col", className)} role="presentation" onClick={onClick}>
    {(title || rightButton || leftIcon) && (
      <div className="mb-[14px] flex items-center justify-between">
        <div className="flex items-center justify-start gap-2">
          {leftIcon}
          {title && <h2 className="text-title-1 font-medium">{title}</h2>}
        </div>

        {rightButton && (
          <span aria-hidden className="text-base" onClick={onRightButtonClick}>
            {rightButton}
          </span>
        )}
      </div>
    )}
    <div>{children}</div>
  </section>
);
