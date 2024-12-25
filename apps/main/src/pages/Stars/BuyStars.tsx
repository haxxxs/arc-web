import { useCallback, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { useLaunchParams, useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue } from "jotai";

import { cn } from "@arc/ui/cn";
import { GradientStarIcon } from "@arc/ui/icons/gradient-star";
import { TonIcon } from "@arc/ui/icons/shape";

// import { useCheckStarsOrder } from "@/api/architecton/useCheckStarsOrder";
import { useCreateStarsOrder } from "@/api/architecton/useCreateStarsOrder";
import { useStarsCurrencyRate } from "@/api/architecton/useStarsCurrencyRate";
import { useStarsPacks, type StarsPack } from "@/api/architecton/useStarsPacks";
import { isTmaEnvironmentAtom } from "@/atoms/ui";

import { StarsAmountInput } from "./StarsAmountInput";
import { RecipientInput } from "./RecipientInput";

const MINIMUM_STARS_AMOUNT = 50;
const STANDARD_PACKAGES_COUNT = 3;

interface StarsPackageWithPrice extends StarsPack {
  price: number;
}

interface OrderResult {
  status: boolean;
  order_url?: string;
  order_id: string;
}

export const BuyStarsPage = () => {
  const lp = useLaunchParams();
  const utils = useUtils();
  const createOrder = useCreateStarsOrder();
  // const checkOrder = useCheckStarsOrder();
  const starsRate = useStarsCurrencyRate();
  const starsPacks = useStarsPacks();
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  
  const [recipient, setRecipient] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<StarsPackageWithPrice | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [rate, setRate] = useState<number | null>(null);
  const [showExtendedPackages, setShowExtendedPackages] = useState(false);
  const [isRefetching, setIsRefetching] = useState(false);

  const packages = useMemo<StarsPackageWithPrice[]>(() => {
    if (!starsPacks.data || !starsRate.data) return [];
    return starsPacks.data.map((pack) => ({
      amount: Number(pack),
      price: starsRate.data * Number(pack),
    }));
  }, [starsPacks.data, starsRate.data]);

  const standardPackages = useMemo(() => packages.slice(0, STANDARD_PACKAGES_COUNT), [packages]);
  const extendedPackages = useMemo(() => packages.slice(STANDARD_PACKAGES_COUNT), [packages]);

  const displayedPackages = useMemo(
    () => (showExtendedPackages ? packages : standardPackages),
    [packages, standardPackages, showExtendedPackages],
  );

  const arcPayOpeningHandler = useCallback(
    (url: string, isTelegramHost = true) => {
      if (isTma && isTelegramHost) {
        utils.openTelegramLink(url);
      } else {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    },
    [isTma, utils],
  );

  const handleAmountInputFocusChange = useCallback(
    async (focused: boolean) => {
      if (!focused) {
        setIsRefetching(true);
        try {
          const result = await starsRate.refetch();
          if (result.data !== undefined) {
            setRate(result.data);
          }
        } catch (error) {
          console.error(error);
          toast.error("Failed to refresh rate. Please try again.");
        } finally {
          setIsRefetching(false);
        }
      }
    },
    [starsRate],
  );

  const handleRefreshRate = useCallback(async () => {
    setIsRefetching(true);
    try {
      const result = await starsRate.refetch();
      if (result.data !== undefined) {
        setRate(result.data);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to refresh rate. Please try again.");
    } finally {
      setIsRefetching(false);
    }
  }, [starsRate]);

  const handleBuyClick = useCallback(async () => {
    try {
      const amount = selectedPackage?.amount || Number(customAmount);

      if (!selectedPackage && (Number.isNaN(amount) || amount < MINIMUM_STARS_AMOUNT)) {
        toast.error(`Minimum amount is ${MINIMUM_STARS_AMOUNT} stars`);
        return;
      }

      if (!lp.initData?.user?.id) {
        toast.error("User ID not found");
        return;
      }

      const currentRate = starsRate.data || rate;
      if (!currentRate) {
        toast.error("Failed to get current rate");
        return;
      }

      const price = currentRate * amount;

      const result: OrderResult = await createOrder.mutateAsync({
        tg_id: lp.initData.user.id,
        username: recipient,
        price,
        amount,
        currency: "TON",
      });

      if (result.status && result.order_url) {
        // await checkOrder.mutateAsync({
        //   order_id: result.order_id,
        // });
        arcPayOpeningHandler(result.order_url);
      } else {
        toast.error("Failed to create order");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to create order. Please try again.");
    }
  }, [selectedPackage, customAmount, lp.initData?.user?.id, starsRate.data, rate, recipient, createOrder, arcPayOpeningHandler]);

  const handleBuyForMyself = useCallback(() => {
    if (lp.initData?.user?.username) {
      setRecipient(lp.initData.user.username);
    }
  }, [lp.initData?.user?.username]);

  const isButtonDisabled = !recipient || (!selectedPackage && !customAmount);

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1">
        <div className="container mx-auto max-w-md py-4">
          <h1 className="text-title-1 mb-4 font-medium">Buy Telegram Stars</h1>

          <div className="space-y-6">
            <RecipientInput
              username={lp.initData?.user?.username}
              userPhotoUrl={lp.initData?.user?.photoUrl}
              value={recipient}
              onBuyForMyself={handleBuyForMyself}
              onChange={setRecipient}
            />

            <div>
              <span className="text-headline mb-4 block font-medium">Choose quantity of Telegram Stars</span>
              <StarsAmountInput
                isLoading={starsRate.isPending || isRefetching}
                rate={starsRate.data || rate!}
                value={customAmount}
                onChange={(value) => {
                  setCustomAmount(value);
                  setSelectedPackage(null);
                }}
                onFocusChange={handleAmountInputFocusChange}
                onRefreshRate={handleRefreshRate}
              />
            </div>

            <div>
              <span className="text-headline mb-4 block font-medium">Or select a package</span>
              <div>
                <div className="space-y-2">
                  {displayedPackages.map((pack) => (
                    <button
                      key={pack.amount}
                      className={cn(
                        "relative flex w-full items-center justify-between px-4 py-3",
                        "bg-background-secondary rounded-2xl",
                        selectedPackage === pack && "ring-accent ring-2",
                      )}
                      type="button"
                      onClick={() => {
                        setSelectedPackage(pack);
                        setCustomAmount("");
                      }}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-full border-2",
                            selectedPackage === pack ? "border-accent bg-accent/10" : "border-text-secondary",
                          )}
                        >
                          {selectedPackage === pack && <div className="bg-accent h-2 w-2 rounded-full" />}
                        </div>
                        <div className="flex items-center gap-2">
                          <GradientStarIcon className="stroke-background-secondary absolute h-6 w-6 translate-x-[-4px]" />
                          <GradientStarIcon className="stroke-background-secondary h-6 w-6" />
                          <span className="text-headline font-medium">{pack.amount} Stars</span>
                        </div>
                      </div>

                      <span className="text-subhead flex items-center justify-center gap-1">
                        <TonIcon className="fill-accent h-3 w-3" />
                        {pack.price.toFixed(4)}
                      </span>
                    </button>
                  ))}
                </div>

                {extendedPackages.length > 0 && (
                  <button
                    className="bg-background-secondary text-headline text-accent mt-2 w-full rounded-2xl py-3 text-center font-medium"
                    type="button"
                    onClick={() => setShowExtendedPackages(!showExtendedPackages)}
                  >
                    {showExtendedPackages ? "Show Less Options" : "See More Options"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-background">
        <button
          className={cn(
            "text-headline w-full rounded-2xl p-3 font-medium",
            isButtonDisabled ? "bg-accent-2" : "bg-accent",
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
