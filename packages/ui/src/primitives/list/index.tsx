import React, { HTMLAttributes, RefObject } from "react";

import { cn } from "@/utils/cn";

interface ListProps {
  children: React.ReactNode;
  withGap?: boolean;
  onExpand?: () => void;
  expandText?: string;
  className?: string;
  listRef?: RefObject<HTMLDivElement>;
}

export const List: React.FC<ListProps & HTMLAttributes<HTMLDivElement>> = ({
  children,
  withGap = false,
  onExpand,
  expandText = "See All",
  className,
  listRef,
  ...otherProps
}) => (
  <div
    className={cn("flex flex-col", withGap ? "gap-3" : "bg-background-secondary rounded-2xl pt-1", className)}
    ref={listRef}
    {...otherProps}
  >
    {children}
    {!!onExpand && (
      <button type="button" onClick={onExpand} className="text-accent focus:text-accent-2 w-full self-center p-3">
        {expandText}
      </button>
    )}
  </div>
);
