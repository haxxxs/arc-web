import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { useLaunchParams, useUtils } from "@telegram-apps/sdk-react";
import { useAtomValue, useSetAtom } from "jotai";

import { cn } from "@arc/ui/cn";
import { GradientStarIcon } from "@arc/ui/icons/gradient-star";
import { TonIcon } from "@arc/ui/icons/shape";
import { ShowMainButton } from "@/components/MainButton/ShowMainButton";

import { useCreateStarsOrder, type CreateStarsOrderResponse } from "@/api/architecton/useCreateStarsOrder";
import { useStarsCurrencyRate } from "@/api/architecton/useStarsCurrencyRate";
import { useStarsPacks, type StarsPack } from "@/api/architecton/useStarsPacks";
import { isTmaEnvironmentAtom, showMenuAtom } from "@/atoms/ui";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { StarsAmountInput } from "./StarsAmountInput";
import { RecipientInput } from "./RecipientInput";

const MINIMUM_STARS_AMOUNT = 50;
const STANDARD_PACKAGES_COUNT = 3;

interface StarsPackageWithPrice extends StarsPack {
  price: number;
}

export const BuyStarsPage = () => {
  const lp = useLaunchParams();
  const showMenu = useSetAtom(showMenuAtom);
  const utils = useUtils();
  const createOrder = useCreateStarsOrder();
  const starsRate = useStarsCurrencyRate();
  const starsPacks = useStarsPacks();
  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const { formatTokenValue } = useFormatter();

  const [recipient, setRecipient] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<StarsPackageWithPrice | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [showExtendedPackages, setShowExtendedPackages] = useState(false);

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

  const handleRefreshRate = useCallback(async () => {
    if (starsRate.isRefetching) return;
    
    try {
      await starsRate.refetch();
    } catch (error) {
      console.error(error);
      toast.error("Failed to refresh rate. Please try again.");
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

      const currentRate = starsRate.data;
      if (!currentRate) {
        toast.error("Failed to get current rate");
        return;
      }

      const price = currentRate * amount;

      const result: CreateStarsOrderResponse = await createOrder.mutateAsync({
        tg_id: lp.initData.user.id,
        username: recipient,
        price,
        amount,
        currency: "TON",
      });

      if (result.status && result.order_url) {
        arcPayOpeningHandler(result.order_url);
      } else {
        toast.error("Failed to create order");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to create order. Please try again.");
    }
  }, [selectedPackage, customAmount, lp.initData?.user?.id, starsRate.data, recipient, createOrder, arcPayOpeningHandler]);

  const handleBuyForMyself = useCallback(() => {
    if (lp.initData?.user?.username) {
      setRecipient(lp.initData.user.username);
    }
  }, [lp.initData?.user?.username]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const isButtonDisabled = !recipient || (!selectedPackage && !customAmount);

  return (
    <ShowMainButton
      disabled={isButtonDisabled}
      loading={createOrder.isPending}
      title="Buy"
      onClick={handleBuyClick}
    >
      <div className="flex h-full flex-col">
        <div className="flex-1">
          <div className="w-full mx-auto max-w-md py-4">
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
                  isLoading={starsRate.isPending || starsRate.isRefetching}
                  rate={starsRate.data}
                  value={customAmount}
                  onChange={(value) => {
                    setCustomAmount(value);
                    setSelectedPackage(null);
                  }}
                  onRefreshRate={handleRefreshRate}
                />
              </div>

              {packages.length > 0 && (
                <div>
                  <span className="text-headline mb-4 block font-medium">Or select a package</span>
                  <div className={cn(showExtendedPackages ? "mb-10" : "mb-2")}>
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
                              <span className="text-headline font-medium">{formatTokenValue(pack.amount)} Stars</span>
                            </div>
                          </div>

                          <span className="text-subhead flex items-center justify-center gap-1">
                            <TonIcon className="fill-accent h-3 w-3" />
                            {formatTokenValue(pack.price)}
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
              )}
            </div>
          </div>
        </div>
      </div>
    </ShowMainButton>
  );
};
