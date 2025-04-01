import type { HistoryItemDTO } from "@arc/shared/api/architecton/useHistory";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { openLink } from "@telegram-apps/sdk";
import { useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { trimAddress } from "@arc/sdk";
import { useHistory } from "@arc/shared/api/architecton/useHistory";
import { useAssetDetails } from "@arc/shared/api/stonFi/useAssetDetails";
import { NATIVE_TON_ADDRESS } from "@arc/shared/constants/tokens";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { sleep } from "@arc/shared/utils/sleep";
import { cn } from "@arc/ui/cn";
import { Drawer } from "@arc/ui/drawer";
import { ArrowCircleDown2Icon } from "@arc/ui/icons/arrow-circle-down-2";
import { ArrowCircleUp2Icon } from "@arc/ui/icons/arrow-circle-up-2";
import { GlobalIcon } from "@arc/ui/icons/global";
import { Image } from "@arc/ui/image";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";
import { PageLoader } from "@arc/ui/loader";

import { showMenuAtom } from "@/atoms/ui";
import { ScrollToTopOnMount } from "@/components/ScrollToTopOnMount";

export const History = () => {
  const { t } = useTranslation("wallet");

  const { data: tonData } = useAssetDetails(NATIVE_TON_ADDRESS);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeTransaction, setActiveTransaction] = useState<HistoryItemDTO[number] | null>(null);

  const { data, isLoading } = useHistory();
  const setShowMenu = useSetAtom(showMenuAtom);
  const { formatDate, formatTokenValue } = useFormatter();

  useEffect(() => {
    setShowMenu(false);

    return () => {
      setShowMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const groupedTransactions = useMemo(() => {
    if (!data) return {};

    return data.reduce(
      (acc, transaction) => {
        const date = formatDate(new Date(transaction.utime * 1000), false);

        if (!acc[date]) {
          acc[date] = [];
        }
        acc[date].push(transaction);
        return acc;
      },
      {} as Record<string, typeof data>,
    );
  }, [formatDate, data]);

  const handleAddressClick = (address?: string) => {
    if (!address) return;

    if (openLink.isAvailable()) {
      openLink(`https://tonviewer.com/${address}`);
      return;
    }

    window.open(`https://tonviewer.com/${address}`, "_blank");
  };

  const handleTransactionClick = () => {
    toast.error(t("ERRORS.COMING_SOON"), { icon: "🚧", id: "coming-soon" });
  };

  // HACK: for correct rendering
  const handleDrawerOpen = async (tx: HistoryItemDTO[number] | null) => {
    setIsDrawerOpen(!!tx);
    await sleep(300);
    setActiveTransaction(tx);
  };

  if (isLoading) {
    return <PageLoader />;
  }

  return (
    <div className="pb-6">
      <ScrollToTopOnMount />
      <h1 className="text-title-1 text-text mt-4 font-medium">{t("HISTORY.TITLE")}</h1>

      {data?.length === 0 && <div className="text-text-secondary mt-5">{t("HISTORY.EMPTY")}</div>}

      {Object.entries(groupedTransactions).map(([date, transactions]) => (
        <div key={date}>
          <h2 className="mb-2 mt-5 text-lg font-semibold capitalize">{date}</h2>
          <List className={transactions.length <= 1 ? "p-0" : "pt-1"}>
            {transactions.map((tx) => (
              <ListItem
                key={tx.utime}
                leftBottomText={trimAddress(tx.type === "in" ? tx.addressFrom : tx.addressTo)}
                leftIcon={
                  tx.type === "in" ? (
                    <ArrowCircleDown2Icon className="bg-accent flex h-11 w-11 items-center justify-center rounded-full stroke-white p-2" />
                  ) : (
                    <ArrowCircleUp2Icon className="bg-accent flex h-11 w-11 items-center justify-center rounded-full stroke-white p-2" />
                  )
                }
                leftTopText={
                  <p className="font-normal">{tx.type === "in" ? t("HISTORY.RECEIVED") : t("HISTORY.SENT")}</p>
                }
                rightBottomText={formatDate(new Date(tx.utime * 1000))}
                rightTopText={
                  <p
                    className={cn("font-medium", tx.type === "in" && "text-positive")}
                  >{`${tx.type === "in" ? "+" : "-"}${formatTokenValue(tx.value)} ${tx.symbol}`}</p>
                }
                withSeparator
                onClick={() => {
                  handleDrawerOpen(tx);
                }}
              />
            ))}
          </List>
        </div>
      ))}

      <Drawer
        height="xl"
        isBorderHidden
        isOpen={!!activeTransaction && isDrawerOpen}
        onClose={() => {
          handleDrawerOpen(null);
        }}
      >
        <div className="flex h-full flex-col justify-center gap-3">
          <div className="flex flex-col items-center">
            <Image alt="TON Logo" className="h-16 w-16 rounded-full" src={tonData?.asset.image_url || ""} />

            <div className="text-title-2 my-3 font-medium">{`${activeTransaction?.type === "in" ? "+" : "-"}${formatTokenValue(activeTransaction?.value)} ${activeTransaction?.symbol}`}</div>
            {activeTransaction?.utime && (
              <div className="text-subhead text-text-secondary">
                {formatDate(new Date(activeTransaction.utime * 1000))}
              </div>
            )}
          </div>

          <List className="m-4">
            <ListItem
              leftBottomText={
                <div
                  className="text-accent"
                  role="link"
                  tabIndex={0}
                  onClick={() =>
                    handleAddressClick(
                      activeTransaction?.type === "out" ? activeTransaction?.addressTo : activeTransaction?.addressFrom,
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleAddressClick(
                        activeTransaction?.type === "out"
                          ? activeTransaction?.addressTo
                          : activeTransaction?.addressFrom,
                      );
                    }
                  }}
                >
                  {trimAddress(
                    activeTransaction?.type === "out" ? activeTransaction?.addressTo : activeTransaction?.addressFrom,
                    8,
                    24,
                  )}
                </div>
              }
              leftTopText={
                activeTransaction?.type === "out" ? t("HISTORY.RECIVER_ADDRESS") : t("HISTORY.SENDER_ADDRESS")
              }
            />

            {activeTransaction?.comment && (
              <ListItem leftTopText={t("HISTORY.COMMENT")} rightTopText={activeTransaction?.comment} />
            )}
          </List>

          <div className="mt-2 flex justify-center">
            <button
              className="border-accent flex items-center gap-2 rounded-2xl border px-6 py-2"
              type="button"
              onClick={handleTransactionClick}
            >
              <GlobalIcon className="stroke-accent h-6 w-6" />
              <span className="text-accent text-headline font-medium">{t("HISTORY.TRANSACTION")}</span>
            </button>
          </div>
        </div>
      </Drawer>
    </div>
  );
};
