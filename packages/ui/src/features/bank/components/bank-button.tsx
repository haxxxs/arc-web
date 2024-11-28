import React, { memo } from "react";

import { cn } from "@/utils/cn";

interface IconButtonProps {
  icon: React.ReactElement;
  label: string;
  onClick?: () => void;
  className?: string;
}

export const BankButton = memo(({ icon, label, onClick, className }: IconButtonProps) => (
  <button
    className={cn(
      "bg-accent flex w-full flex-row items-center justify-center gap-2 rounded-2xl stroke-white",
      className,
    )}
    type="button"
    onClick={onClick}
  >
    {icon}
    <div className="text-base text-white">{label}</div>
  </button>
));

BankButton.displayName = "BankButton";
