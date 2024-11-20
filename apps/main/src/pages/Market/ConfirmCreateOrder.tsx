import type { CreateOrderRequestQuery, MarketModeType } from "@/api/market/useMyOrders";

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import { useAtomValue, useSetAtom } from "jotai";

import { ConfirmCreateOrderPage } from "@arc/ui/features/market/confirm-create-order-page";

import { useCreateOrderMutation } from "@/api/market/useCreateOrderMutation";
import { orderDataAtom } from "@/atoms/market";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { ORDER_EXPIRED_TIME } from "@/constants/market";
import { MarketRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { MarketMode } from "./CreateOrder";

export const ConfirmCreateOrder: React.FC = () => {
  const showMenu = useSetAtom(showMenuAtom);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { formatTokenValue } = useFormatter();
  const { fromAsset, toAsset, fromValue, toValue, type: orderMode } = useAtomValue(orderDataAtom);
  const { mutateAsync: confirmOrder } = useCreateOrderMutation();

  const { sendTransaction } = useTransaction();
  const { PincodeModalComponent } = usePincodeModal();

  const [isShowMainButton, setIsShowMainButton] = useState(true);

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

  useEffect(() => {
    if (![fromAsset, toAsset, fromValue, toValue, orderMode].every((item) => !!item)) {
      navigate(MarketRoute.create);
    }
  }, [fromAsset, toAsset, fromValue, toValue, orderMode]);

  const onConfirmClick = async (): Promise<any> => {
    setIsShowMainButton(false);
    const _fromAsset = orderMode === MarketMode.BUY ? toAsset : fromAsset;
    const _toAsset = orderMode === MarketMode.BUY ? fromAsset : toAsset;
    const _fromValue = orderMode === MarketMode.BUY ? toValue : fromValue;
    const _toValue = orderMode === MarketMode.BUY ? fromValue : toValue;

    const data: CreateOrderRequestQuery = {
      type: orderMode as MarketModeType,
      fromAsset: { type: _fromAsset?.type as string, address: _fromAsset?.meta?.address as string },
      toAsset: { type: _toAsset?.type as string, address: _toAsset?.meta?.address as string },
      fromValue: Number(_fromValue),
      toValue: Number(_toValue),
    };

    const order = await confirmOrder(data);
    await sendTransaction(order?.rawTxn);
    navigate(MarketRoute.index, { replace: true });
  };

  return (
    <>
      <ShowMainButton hidden={!isShowMainButton} title={t("MARKET.CREATE_AD")} onClick={onConfirmClick}>
        <ConfirmCreateOrderPage
          fromAsset={fromAsset}
          fromValue={fromValue}
          orderExpiredTime={ORDER_EXPIRED_TIME}
          orderMode={orderMode}
          textContents={textContents}
          toAsset={toAsset}
          toValue={toValue}
          formatTokenValue={formatTokenValue}
          translate={t}
        />
      </ShowMainButton>
      {PincodeModalComponent}
    </>
  );
};
