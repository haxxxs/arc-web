import { useEffect, useRef, useState } from "react";

import { cn } from "@arc/ui/cn";
import { CloseIcon } from "@arc/ui/icons/close";
import { GradientStarIcon } from "@arc/ui/icons/gradient-star";
import { LoaderIcon } from "@arc/ui/icons/loader";
import { TonIcon } from "@arc/ui/icons/shape";
import { useFormatter } from "@/utils/hooks/useFormatter";

interface StarsAmountInputProps {
  value: string;
  onChange: (value: string) => void;
  onFocusChange?: (isFocused: boolean) => void;
  isLoading?: boolean;
  rate?: number;
  onRefreshRate: () => void;
}

export const StarsAmountInput = ({
  value,
  onChange,
  onFocusChange,
  isLoading,
  rate,
  onRefreshRate,
}: StarsAmountInputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [timer, setTimer] = useState(30);
  const [shouldRefresh, setShouldRefresh] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { formatTokenValue } = useFormatter();

  useEffect(() => {
    if (!value || isFocused) {
      setTimer(30);
      setShouldRefresh(false);
      return;
    }

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1 && !isLoading && !shouldRefresh) {
          setShouldRefresh(true);
          return prev;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [value, isFocused, isLoading, shouldRefresh]);

  useEffect(() => {
    if (shouldRefresh && !isLoading) {
      onRefreshRate();
    }
  }, [shouldRefresh, isLoading, onRefreshRate]);

  useEffect(() => {
    if (!isLoading && shouldRefresh) {
      setShouldRefresh(false);
      setTimer(30);
    }
  }, [isLoading, shouldRefresh]);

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

  const getDisplayValue = (rate: number | undefined, value: string) => {
    if (rate && value) {
      return formatTokenValue(Number(value) * rate);
    }
    return "0";
  };

  return (
    <div className="space-y-1">
      <div
        className={cn(
          "bg-background-secondary relative mb-2 flex w-full items-center rounded-2xl",
          isFocused && "ring-accent ring-2",
        )}
        role="button"
        tabIndex={0}
        onClick={() => {
          setIsFocused(true);
          onFocusChange?.(true);
          setTimeout(() => {
            inputRef.current?.focus();
          }, 0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsFocused(true);
            onFocusChange?.(true);
            setTimeout(() => {
              inputRef.current?.focus();
            }, 0);
          }
        }}
      >
        {value && !isFocused ? (
          <>
            <div className="flex cursor-pointer items-center gap-2 px-4 py-3">
              <GradientStarIcon className="stroke-background-secondary absolute z-10 h-6 w-6" />
              <GradientStarIcon className="stroke-background-secondary h-6 w-6 translate-x-[4px]" />
              <div className="flex flex-col">
                <div className="text-text-secondary text-caption-2">Amount</div>
                {formatTokenValue(Number(value))}
              </div>
            </div>
            <div className="text-subhead absolute right-4 top-1/2 flex -translate-y-1/2 items-center gap-2">
              <div className="flex items-center gap-1">
                <TonIcon className="fill-accent h-3 w-3" />
                {isLoading && <LoaderIcon className="stroke-accent h-3 w-3 animate-spin" />}
                {getDisplayValue(rate, value)}
              </div>
              <button
                aria-label="Clear input"
                className="text-text-secondary"
                type="button"
                onClick={handleReset}
              >
                <CloseIcon className="stroke-text-secondary stroke-1" />
              </button>
            </div>
          </>
        ) : (
          <input
            ref={inputRef}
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
      {!isFocused && value && (
        <div className="text-text-secondary text-subhead mt-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>1 Star ≈ {formatTokenValue(rate) || "0"} TON</span>
          </div>
          <span>upd {timer} s.</span>
        </div>
      )}
    </div>
  );
};
