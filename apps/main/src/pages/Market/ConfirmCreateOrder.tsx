import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useAtomValue, useSetAtom } from "jotai";

import { AssetIcon } from "@arc/ui/features/market/components/asset-icon";
import { ReceiveSquare2Icon } from "@arc/ui/icons/receive-square-2";
import { SendSquare2Icon } from "@arc/ui/icons/send-square-2";
import { List } from "@arc/ui/list";
import { Box } from "@arc/ui/primitives/box";
import { Section } from "@arc/ui/section";

import { orderDataAtom } from "@/atoms/market";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { ORDER_EXPIRED_TIME } from "@/constants/market";

import { MarketMode } from "./CreateOrder";

export const ConfirmCreateOrder: React.FC = () => {
  const showMenu = useSetAtom(showMenuAtom);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { fromAsset, toAsset, fromValue, toValue, type: orderMode } = useAtomValue(orderDataAtom);

  const textContents =
    orderMode === MarketMode.BUY
      ? { primaryTitle: t("MARKET.ORDER_CONFIRM.YOU_BUY"), secondaryTitle: t("MARKET.ORDER_CONFIRM.YOU_GIVE") }
      : { primaryTitle: t("MARKET.ORDER_CONFIRM.YOU_SELL"), secondaryTitle: t("MARKET.ORDER_CONFIRM.YOU_RECEIVE") };

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, []);

  const onConfirmClick = async (): Promise<any> => {
    const _fromAsset = orderMode === MarketMode.BUY ? toAsset : fromAsset;
    const _toAsset = orderMode === MarketMode.BUY ? fromAsset : toAsset;
    const _fromValue = orderMode === MarketMode.BUY ? toValue : fromValue;
    const _toValue = orderMode === MarketMode.BUY ? fromValue : toValue;

    const data = {
      type: orderMode,
      fromAsset: { type: _fromAsset?.type as string, address: _fromAsset?.meta?.address as string },
      toAsset: { type: _toAsset?.type as string, address: _toAsset?.meta?.address as string },
      fromValue: Number(_fromValue),
      toValue: Number(_toValue),
    };

    try {
      // const order = await createOrderApi(data);
      // if (order.error) {
      //   const error = order.error as FetchBaseQueryError;
      //   if (Number(error.status) < 500) {
      //     throw new Error("Order creating is failed");
      //   }
      //   if (retryCount < 3) {
      //     setRetryCount((r) => r + 1);
      //     return await confirmHandler();
      //   }
      //   throw new Error("Transaction failed");
      // }
      // if (order.data && order.data.rawTxn) {
      //   const { rawTxn } = order.data;
      //   const body = Cell.fromBase64(rawTxn.body);
      //   await ton.sender.send({
      //     value: BigInt(rawTxn.value).valueOf(),
      //     to: rawTxn.to,
      //     body: body,
      //     sendMode: rawTxn.mode,
      //   });
      // }
    } catch (e) {
      // dispatch(showAlert({ message: "Transaction failed", duration: 3000 }));
    }
    navigate("/market", { replace: true });
  };

  return (
    <ShowMainButton hidden={false} title={t("MARKET.CREATE_AD")} onClick={onConfirmClick}>
      <Section
        title={textContents.primaryTitle}
        className="market-order-asset"
        leftIcon={
          orderMode === MarketMode.SELL ? (
            <SendSquare2Icon className="stroke-accent" />
          ) : (
            <ReceiveSquare2Icon className="stroke-accent" />
          )
        }
      >
        <Box className="py-3 pl-5 pr-4">
          <div className="flex w-full items-center gap-3">
            {fromAsset && (
              <AssetIcon
                image={fromAsset.meta?.image}
                imageData={fromAsset.meta?.imageData}
                className="h-12 w-12 rounded-full"
              />
            )}
            <div className="grow">{fromAsset?.meta?.name}</div>
            <div>{fromValue}</div>
          </div>
        </Box>
      </Section>
      <Section
        title={textContents.secondaryTitle}
        className="market-order-asset"
        leftIcon={
          orderMode === MarketMode.SELL ? (
            <ReceiveSquare2Icon className="stroke-accent" />
          ) : (
            <SendSquare2Icon className="stroke-accent" />
          )
        }
      >
        <Box className="py-3 pl-5 pr-4">
          <div className="flex w-full items-center gap-3">
            <AssetIcon
              image={toAsset?.meta?.image}
              imageData={toAsset?.meta?.imageData}
              className="h-12 w-12 rounded-full"
            />
            <div className="grow">{toAsset?.meta?.name}</div>
            <div>{toValue}</div>
          </div>
        </Box>
      </Section>
      <Section title={t("MARKET.ORDER_CONFIRM.INFO")}>
        <List>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
            <div className="grow">{t("MARKET.ORDER_CONFIRM.COMMISSION")}</div>
            <div>0.01 TON</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
            <div className="grow">{t("MARKET.ORDER_CONFIRM.GAS")}</div>
            <div>~ 0.14 TON</div>
          </div>
          <div className="flex w-full items-center justify-between px-4 py-3">
            <div className="grow">{t("MARKET.ORDER_CONFIRM.LOCK_TIME")}</div>
            <div>{t("MARKET.ORDER_CONFIRM.MINUTES_SHORT", { minutes: ORDER_EXPIRED_TIME / 1000 / 60 })}</div>
          </div>
        </List>
      </Section>
    </ShowMainButton>
  );
};
