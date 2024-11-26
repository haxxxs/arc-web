import React from "react";

import { cn } from "@/utils/cn";

interface BankReferralCounterProps {
  icon: React.ReactElement;
  count: string;
  className?: string;
}
const BankReferralCounter = ({ icon, count, className }: BankReferralCounterProps) => (
  <div
    className={cn(
      "border-accent bg-accent my-3 grid h-12 grid-cols-[0.75fr,1fr] items-center overflow-hidden rounded-xl border-2",
      className,
    )}
  >
    <div className="flex h-full w-full items-center justify-center stroke-white text-white">{icon}</div>
    <div className="text-accent text-title-2 bg-background-secondary flex h-full items-center justify-center text-center font-medium">
      {count}
    </div>
  </div>
);

export default BankReferralCounter;
