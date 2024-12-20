import { useState } from "react";

import { cn } from "@arc/ui/cn";
import { CloseIcon } from "@arc/ui/icons/close";
import { GradientStarIcon } from "@arc/ui/icons/gradient-star";
import { TonIcon } from "@arc/ui/icons/shape";

interface StarsAmountInputProps {
  value: string;
  onChange: (value: string) => void;
  onFocusChange?: (isFocused: boolean) => void;
}

export const StarsAmountInput = ({ value, onChange, onFocusChange }: StarsAmountInputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    if (/^\d*$/.test(newValue)) {
      const numericValue = Number(newValue);

      if (numericValue > 1000000) {
        return;
      }

      onChange(newValue);
    }
  };

  const handleReset = () => {
    onChange("");
  };

  return (
    <div className="space-y-1">
      <div
        className={cn(
          "bg-background-secondary relative mb-2 flex w-full items-center rounded-2xl",
          isFocused && "ring-accent ring-2",
        )}
      >
        {value && !isFocused ? (
          <>
            <div className="flex items-center gap-2 px-4 py-3">
              <GradientStarIcon className="absolute z-10 h-6 w-6 stroke-background-secondary" />
              <GradientStarIcon className="h-6 w-6 translate-x-[4px] stroke-background-secondary" />
              <div className="flex flex-col">
                <div className="text-text-secondary text-caption-2">Amount</div>
                {value}
              </div>
            </div>
            <div className="text-subhead absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-2">
              <div className="flex items-center gap-1">
                <TonIcon className="fill-accent h-3 w-3" />
                {(Number(value) * 0.0009).toFixed(4)}
              </div>
              <button
                aria-label="Clear input"
                className="text-text-secondary hover:text-text-primary text-lg"
                type="button"
                onClick={handleReset}
              >
                <CloseIcon className="stroke-text-secondary stroke-1" />
              </button>
            </div>
          </>
        ) : (
          <input
            className="bg-background-secondary placeholder:text-text-secondary text-text w-full rounded-2xl border-none p-4 focus:outline-none"
            max="1000000"
            placeholder="Enter amount from 50 to 1,000,000"
            value={value}
            onBlur={() => {
              setIsFocused(false);
              onFocusChange?.(false);
            }}
            onChange={handleInputChange}
            onFocus={() => {
              setIsFocused(true);
              onFocusChange?.(true);
            }}
          />
        )}
      </div>
    </div>
  );
};
