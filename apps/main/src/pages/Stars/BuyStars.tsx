import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { useLaunchParams, useUtils } from "@telegram-apps/sdk-react";

import { cn } from "@arc/ui/cn";
import { GradientStarIcon } from "@arc/ui/icons/gradient-star";
import { TonIcon } from "@arc/ui/icons/shape";
import { CloseIcon } from "@arc/ui/icons/close";
import { useCreateStarsOrder } from "@/api/architecton/useCreateStarsOrder";

import { useAtomValue } from "jotai";
import { isTmaEnvironmentAtom } from "@/atoms/ui";
import { useCheckStarsOrder } from "@/api/architecton/useCheckStarsOrder";
import { StarsAmountInput } from "./StarsAmountInput";

interface StarPackage {
  amount: number;
  price: number;
}
// TODO: вероятно нужно будет поправить и объядинить в единый массив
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
// TODO: проинтегрировать с api 
const STAR_TO_TON_RATE = 0.0009;

export const BuyStarsPage = () => {
  const lp = useLaunchParams();
  const utils = useUtils();
  const createOrder = useCreateStarsOrder();
  const checkOrder = useCheckStarsOrder();
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const [recipient, setRecipient] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<StarPackage | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [showExtendedPackages, setShowExtendedPackages] = useState(false);
  const [isAmountInputFocused, setIsAmountInputFocused] = useState(false);
  const [isRecipientInputFocused, setIsRecipientInputFocused] = useState(false);

  const arcPayOpeningHandler = useCallback(
    (url: string, isTelegramHost: boolean = true) => {
      if (isTma && isTelegramHost) {
        utils.openTelegramLink(url);
      } else {
        window.open(url, "_blank");
      }
    },
    [isTma, utils],
  );

  const handleBuyClick = async () => {
    const amount = selectedPackage?.amount || Number(customAmount);

    if (!selectedPackage && amount < 50) {
      toast.error("Minimum amount is 50 stars");
      return;
    }

    if (!lp.initData?.user?.id) {
      toast.error("User ID not found");
      return;
    }

    const price = selectedPackage?.price || (amount * STAR_TO_TON_RATE);

    try {
      const result = await createOrder.mutateAsync({
        tg_id: lp.initData.user.id,
        price,
        amount,
        currency: "TON"
      });
      if(result.status && result.order_url) {
        checkOrder.mutateAsync({
          order_id: result.order_id
        });
        arcPayOpeningHandler(result.order_url);
      }
    } catch (error) {
      console.error("Failed to create order:", error);
    }
  };
  // TODO: сейчас так же при простом вводе в инпуте прикрепляется фотография юзера, с api будет изменено
  const handleBuyForMyself = () => {
    if (lp.initData?.user?.username) {
      setRecipient(lp.initData.user.username);
      setIsRecipientInputFocused(false);
    }
  };

  const handleResetRecipient = () => {
    setRecipient("");
    setIsRecipientInputFocused(true);
  };

  const isButtonDisabled = !recipient || (!selectedPackage && !customAmount);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1">
        <div className="container mx-auto max-w-md py-4">
          <h1 className="text-title-1 mb-4 font-medium">Buy Telegram Stars</h1>

          <div className="space-y-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="text-headline font-medium">Choose recipient</span>
                <button 
                  className="text-accent text-headline font-medium" 
                  type="button"
                  onClick={handleBuyForMyself}
                >
                  Buy for myself
                </button>
              </div>
              <div className="relative">
                {(!recipient || isRecipientInputFocused) ? (
                  <input
                    className="bg-background-secondary text-text placeholder:text-text-secondary focus:ring-accent w-full rounded-2xl p-4 focus:outline-none focus:ring-2"
                    placeholder="Enter Telegram username..."
                    type="text"
                    value={recipient}
                    onBlur={() => setIsRecipientInputFocused(false)}
                    onChange={(e) => setRecipient(e.target.value)}
                    onFocus={() => setIsRecipientInputFocused(true)}
                  />
                ) : (
                  <div className="bg-background-secondary text-text w-full rounded-2xl py-3 px-4">
                    <div className="relative  flex flex-col gap-1">
                      <div className="text-text-secondary text-caption-2">Telegram Username</div>
                      <div className="flex items-center gap-2">
                        {lp.initData?.user?.photoUrl && (
                          <img
                            alt={lp.initData.user.username}
                            className="h-5 w-5 rounded-full"
                            src={lp.initData.user.photoUrl}
                          />
                        )}
                        <span>{recipient}</span>
                      </div>
                      <button
                        className="text-text-secondary absolute right-0 top-1/2 -translate-y-1/2"
                        type="button"
                        onClick={handleResetRecipient}
                      >
                        <CloseIcon className="stroke-text-secondary stroke-1" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <span className="text-headline mb-4 block font-medium">Choose quantity of Telegram Stars</span>
              <StarsAmountInput
                value={customAmount}
                onChange={(value) => {
                  setCustomAmount(value);
                  setSelectedPackage(null);
                }}
                onFocusChange={setIsAmountInputFocused}
              />
              {!isAmountInputFocused && customAmount && (
                <div className="text-text-secondary text-subhead mt-2 flex justify-between items-center">
                  <span>1 Star ≈ {STAR_TO_TON_RATE.toFixed(4)} TON</span>
                  <span>upd 30 s.</span>
                </div>
              )}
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
                          {selectedPackage === pkg && <div className="bg-accent h-2 w-2 rounded-full" />}
                        </div>
                        <div className="flex items-center gap-2">
                          <GradientStarIcon className="absolute h-6 w-6 translate-x-[-4px] stroke-background-secondary" />
                          <GradientStarIcon className="h-6 w-6 stroke-background-secondary" />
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

                <div className="overflow-hidden p-[2px] -m-[2px]">
                  <div className={cn(
                    "space-y-2 transition-all duration-300 ease-in-out",
                    showExtendedPackages ? "mt-2" : "-mt-[500px]"
                  )}>
                    {extendedStarPackages.map((pkg) => (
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
                            {selectedPackage === pkg && <div className="bg-accent h-2 w-2 rounded-full" />}
                          </div>
                          <div className="flex items-center gap-2">
                            <GradientStarIcon className="absolute h-6 w-6 translate-x-[-4px] stroke-background-secondary" />
                            <GradientStarIcon className="h-6 w-6 stroke-background-secondary" />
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

                <button
                  className="bg-background-secondary text-headline text-accent mt-2 w-full rounded-2xl py-3 text-center font-medium"
                  type="button"
                  onClick={() => setShowExtendedPackages(!showExtendedPackages)}
                >
                  {showExtendedPackages ? "Show Less Options" : "See More Options"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-background">
        <button
          className={cn(
            "w-full rounded-2xl p-3 text-headline font-medium",
            isButtonDisabled
              ? "bg-accent-2"
              : "bg-accent"
          )}
          disabled={isButtonDisabled}
          type="button"
          onClick={handleBuyClick}
        >
          Buy
        </button>
      </div>
    </div>
  );
};
