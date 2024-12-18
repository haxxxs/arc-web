import { useState } from "react";

import { cn } from "@arc/ui/cn";
import { CloseIcon } from "@arc/ui/icons/close";
import { GradientStarIcon } from "@arc/ui/icons/gradient-star";
import { TonIcon } from "@arc/ui/icons/shape";

interface StarPackage {
  amount: number;
  price: number;
}

const starPackages: StarPackage[] = [
  { amount: 50, price: 0.1092 },
  { amount: 500, price: 1.0928 },
  { amount: 2500, price: 5.4642 },
];

const extendedStarPackages: StarPackage[] = [
  { amount: 5000, price: 10.9284 },
  { amount: 10000, price: 21.8568 },
  { amount: 25000, price: 54.642 },
];

const StarsAmountInput = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => {
  const [isFocused, setIsFocused] = useState(false);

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
              <GradientStarIcon className="absolute z-10 h-6 w-6" />
              <GradientStarIcon className="h-6 w-6 translate-x-[4px]" />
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
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("");
                }}
              >
                <CloseIcon className="stroke-text-secondary stroke-1" />
              </button>
            </div>
          </>
        ) : (
          <input
            className="bg-background-secondary placeholder:text-text-secondary text-text w-full rounded-2xl border-none p-4 focus:outline-none"
            placeholder="Enter amount from 50 to 1,000,000"
            type="text"
            value={value}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
          />
        )}
      </div>
      {value && !isFocused && <div className="text-text-secondary text-xs">1 Star = 0.0009 TON</div>}
    </div>
  );
};

export const BuyStarsPage = () => {
  const [recipient, setRecipient] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<StarPackage | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [showExtendedPackages, setShowExtendedPackages] = useState(false);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1">
        <div className="container mx-auto max-w-md py-4">
          <h1 className="text-title-1 mb-4 font-medium">Buy Telegram Stars</h1>

          <div className="space-y-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="text-headline font-medium">Choose recipient</span>
                <button className="text-accent text-headline font-medium" type="button">
                  Buy for myself
                </button>
              </div>
              <input
                className="bg-background-secondary text-text placeholder:text-text-secondary focus:ring-accent w-full rounded-2xl p-4 focus:outline-none focus:ring-2"
                placeholder="Enter Telegram username..."
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
              />
            </div>

            <div>
              <span className="text-headline mb-4 block font-medium">Choose quantity of Telegram Stars</span>
              <StarsAmountInput
                value={customAmount}
                onChange={(value) => {
                  setCustomAmount(value);
                  setSelectedPackage(null);
                }}
              />
            </div>

            <div>
              <span className="text-headline mb-4 block font-medium">Or select a package</span>
              <div>
                <div className="space-y-2">
                  {starPackages.map((pkg) => (
                    <button
                      key={pkg.amount}
                      className={cn(
                        "relative flex w-full items-center justify-between px-4 py-3",
                        "bg-background-secondary rounded-2xl",
                        selectedPackage === pkg && "ring-accent ring-2",
                      )}
                      type="button"
                      onClick={() => {
                        setSelectedPackage(pkg);
                        setCustomAmount("");
                      }}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-full border-2",
                            selectedPackage === pkg ? "border-accent bg-accent/10" : "border-text-secondary",
                          )}
                        >
                          {selectedPackage === pkg && <div className="bg-accent h-2.5 w-2.5 rounded-full" />}
                        </div>
                        <div className="flex items-center gap-2">
                          <GradientStarIcon className="absolute h-6 w-6 translate-x-[-4px]" />
                          <GradientStarIcon className="h-6 w-6" />
                          <span className="text-headline font-medium">{pkg.amount} Stars</span>
                        </div>
                      </div>

                      <span className="text-subhead flex items-center justify-center gap-1">
                        <TonIcon className="fill-accent h-3 w-3" />
                        {pkg.price}
                      </span>
                    </button>
                  ))}
                  <div
                    className={cn(
                      "overflow-hidden transition-[max-height] duration-300 ease-in-out",
                      showExtendedPackages ? "max-h-[500px]" : "max-h-0",
                    )}
                  >
                    {extendedStarPackages.map((pkg) => (
                      <button
                        key={pkg.amount}
                        className={cn(
                          "relative mb-2 flex w-full items-center justify-between px-4 py-3",
                          "bg-background-secondary rounded-2xl",
                          selectedPackage === pkg && "ring-accent ring-2",
                        )}
                        type="button"
                        onClick={() => {
                          setSelectedPackage(pkg);
                          setCustomAmount("");
                        }}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={cn(
                              "flex h-5 w-5 items-center justify-center rounded-full border-2",
                              selectedPackage === pkg ? "border-accent bg-accent/10" : "border-text-secondary",
                            )}
                          >
                            {selectedPackage === pkg && <div className="bg-accent h-2.5 w-2.5 rounded-full" />}
                          </div>
                          <div className="flex items-center gap-2">
                            <GradientStarIcon className="absolute h-6 w-6 translate-x-[-4px]" />
                            <GradientStarIcon className="h-6 w-6" />
                            <span className="text-headline font-medium">{pkg.amount} Stars</span>
                          </div>
                        </div>

                        <span className="text-subhead flex items-center justify-center gap-1">
                          <TonIcon className="fill-accent h-3 w-3" />
                          {pkg.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button
                className="bg-background-secondary text-headline text-accent w-full rounded-2xl py-3 text-center font-medium"
                type="button"
                onClick={() => setShowExtendedPackages(!showExtendedPackages)}
              >
                {showExtendedPackages ? "Show Less Options" : "See More Options"}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-background">
        <button
          className="bg-accent w-full rounded-2xl p-3 text-base font-medium text-white transition-colors"
          type="button"
          onClick={() => {
            // логика
          }}
        >
          Buy
        </button>
      </div>
    </div>
  );
};
