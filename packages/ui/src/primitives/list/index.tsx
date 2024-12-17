import type { HTMLAttributes } from "react";

import React, { forwardRef } from "react";

import { cn } from "@/utils/cn";

interface ListProps {
  children: React.ReactNode;
  withGap?: boolean;
  onExpand?: () => void;
  expandText?: string;
  className?: string;
  isExpandDisabled?: boolean;
}

type Ref = HTMLDivElement;

export const List = forwardRef<Ref, ListProps & HTMLAttributes<HTMLDivElement>>(
  (
    { children, withGap = false, onExpand, expandText = "See All", className, isExpandDisabled, ...otherProps },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn("flex flex-col", withGap ? "gap-3" : "bg-background-secondary rounded-2xl", className)}
      {...otherProps}
    >
      {children}
      {!!onExpand && (
        <button
          className="text-accent focus:text-accent-2 w-full self-center p-3"
          disabled={isExpandDisabled}
          type="button"
          onClick={onExpand}
        >
          {expandText}
        </button>
      )}
    </div>
  ),
);

List.displayName = "List";
