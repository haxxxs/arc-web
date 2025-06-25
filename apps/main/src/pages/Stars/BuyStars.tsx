import type { CreateStarsOrderResponse } from "@arc/shared/api/architecton/useCreateStarsOrder";
import type { StarsPack } from "@arc/shared/api/architecton/useStarsPacks";

import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import toast from "react-hot-toast";

import { useSetAtom } from "jotai";

import { usePlatformFeature } from "@/hooks/platform";
import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { useCreateStarsOrder } from "@arc/shared/api/architecton/useCreateStarsOrder";
import { useStarsCurrencyRate } from "@arc/shared/api/architecton/useStarsCurrencyRate";
import { useStarsPacks } from "@arc/shared/api/architecton/useStarsPacks";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { cn } from "@arc/ui/cn";
import { TonIcon } from "@arc/ui/icons/shape";
import { StarsIcon } from "@arc/ui/icons/telegram-stars";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton/ShowMainButton";

import { RecipientInput, type RecipientInputRef } from "./RecipientInput";
import { StarsAmountInput } from "./StarsAmountInput";

const MINIMUM_STARS_AMOUNT = 50;
const STANDARD_PACKAGES_COUNT = 3;

interface StarsPackageWithPrice extends StarsPack {
  price: number;
}

export const BuyStarsPage = () => {
  const { t } = useTranslation("wallet");
  const showMenu = useSetAtom(showMenuAtom);

  const lp = usePlatformFeature();
  const { openLink } = lp;
  const userId = lp.useTelegramData().initData?.user?.id ?? 0;
  const username = lp.useTelegramData().initData?.user?.username ?? "";

  const activeWallet = useTonWallet();

  const createOrder = useCreateStarsOrder();
  const starsRate = useStarsCurrencyRate();
  const starsPacks = useStarsPacks();
  const { formatTokenValue } = useFormatter();

  const [recipient, setRecipient] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<StarsPackageWithPrice | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [showExtendedPackages, setShowExtendedPackages] = useState(false);
  const [recipientError, setRecipientError] = useState(false);

  const recipientInputRef = useRef<RecipientInputRef>(null);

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

  const handleRefreshRate = useCallback(async () => {
    if (starsRate.isRefetching) return;

    try {
      await starsRate.refetch();
    } catch (error) {
      console.error(error);
      toast.error(t("STARS.REFRESH_ERROR"));
    }
  }, [starsRate, t]);

  const handleBuyClick = useCallback(async () => {
    try {
      if (!activeWallet) {
        toast.error(t("STARS.WALLET_NOT_CONNECTED"));
        return;
      }

      if (!recipient.trim()) {
        setRecipientError(true);
        recipientInputRef.current?.focus();
        return;
      }

      const amount = selectedPackage?.amount || Number(customAmount);

      if (!selectedPackage && (Number.isNaN(amount) || amount < MINIMUM_STARS_AMOUNT)) {
        toast.error(t("STARS.MINIMUM_STARS_AMOUNT", { stars: MINIMUM_STARS_AMOUNT }));
        return;
      }

      if (!userId) {
        toast.error(t("STARS.USER_ID_NOT_FOUND"));
        return;
      }

      const currentRate = starsRate.data;
      if (!currentRate) {
        toast.error(t("STARS.FAILED_GET_RATE"));
        return;
      }

      const price = currentRate * amount;

      const result: CreateStarsOrderResponse = await createOrder.mutateAsync({
        tg_id: userId,
        username: recipient,
        price,
        amount,
        currency: "TON",
      });

      if (result.status && result.order_url) {
        openLink(result.order_url);
      } else {
        toast.error(t("STARS.FAILED_CREATE_ORDER"));
      }
    } catch (error) {
      console.error(error);
      toast.error(t("STARS.FAILED_CREATE_ORDER"));
    }
  }, [
    activeWallet,
    selectedPackage,
    customAmount,
    recipient,
    userId,
    starsRate.data,
    createOrder,
    openLink,
    t,
  ]);

  const handleRecipientChange = useCallback((value: string) => {
    setRecipient(value);
    if (recipientError && value.trim()) {
      setRecipientError(false);
    }
  }, [recipientError]);

  const handleBuyForMyself = useCallback(() => {
    if (username) {
      setRecipient(username || "");
    }
  }, [username]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  return (
    <ShowMainButton
      loading={createOrder.isPending}
      title={t("STARS.BUY")}
      onClick={handleBuyClick}
    >
      <div className="flex h-full flex-col">
        <div className="flex-1">
          <div className="mx-auto w-full max-w-md py-4">
            <h1 className="text-title-1 mb-4 font-medium">{t("STARS.BUY_TG_STARS")}</h1>

            <div className="space-y-6">
              <RecipientInput
                ref={recipientInputRef}
                username={lp.useTelegramData().initData?.user?.username}
                userPhotoUrl={lp.useTelegramData().initData?.user?.photoUrl}
                value={recipient}
                onBuyForMyself={handleBuyForMyself}
                onChange={handleRecipientChange}
              />

              <div>
                <span className="text-headline mb-4 block font-medium">{t("STARS.CHOOSE_QUANTITY")}</span>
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
                  <span className="text-headline mb-4 block font-medium">{t("STARS.OR_SELECT_PACKAGE")}</span>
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
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "flex h-5 w-5 items-center justify-center rounded-full border-2",
                                selectedPackage === pack ? "border-accent bg-accent/10" : "border-text-secondary",
                              )}
                            >
                              {selectedPackage === pack && <div className="bg-accent h-2 w-2 rounded-full" />}
                            </div>
                            <div className="flex items-center gap-2">
                              <StarsIcon className="stroke-background-secondary fill-accent h-6 w-6" />
                              <span className="text-headline font-medium">
                                {t("STARS.STARS_AMOUNT", { amount: formatTokenValue(pack.amount) })}
                              </span>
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
                        {showExtendedPackages ? t("STARS.SHOW_LESS_OPTIONS") : t("STARS.SEE_MORE_OPTIONS")}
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
