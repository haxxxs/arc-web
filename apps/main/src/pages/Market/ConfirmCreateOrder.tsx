import type { CreateOrderRequestQuery, MarketModeType } from "@/api/market/useMyOrders";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useAtomValue, useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { ConfirmCreateOrderPage } from "@arc/ui/features/market/confirm-create-order-page";

import { useCreateOrderMutation } from "@/api/market/useCreateOrderMutation";
import { orderDataAtom } from "@/atoms/market";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { ORDER_EXPIRED_TIME } from "@/constants/market";
import { MarketRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { MarketMode } from "./CreateOrder";

export const ConfirmCreateOrder: React.FC = () => {
  const showMenu = useSetAtom(showMenuAtom);
  const navigate = useNavigate();
  const { t } = useTranslation("market");
  const { formatTokenValue } = useFormatter();
  const { fromAsset, toAsset, fromValue, toValue, type: orderMode } = useAtomValue(orderDataAtom);
  const { mutateAsync: confirmOrder } = useCreateOrderMutation();

  const { sendTransaction, PincodeModalComponent } = useTransaction();

  const [isShowMainButton, setIsShowMainButton] = useState(true);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (fromAsset && toAsset) {
      const _fromValue = fromAsset?.type === "nft" || fromValue;
      const _toValue = toAsset?.type === "nft" || toValue;
      if ([fromAsset, toAsset, _fromValue, _toValue, orderMode].some((item) => !item)) {
        navigate(MarketRoute.create);
      }
    }
  }, [fromAsset, toAsset, fromValue, toValue, orderMode, navigate]);

  const onConfirmClick = async () => {
    setIsShowMainButton(false);
    if (!fromAsset || !toAsset) {
      return;
    }
    const _fromAsset = orderMode === MarketMode.BUY ? toAsset : fromAsset;
    const _toAsset = orderMode === MarketMode.BUY ? fromAsset : toAsset;
    const _fromValue = orderMode === MarketMode.BUY ? toValue : fromValue;
    const _toValue = orderMode === MarketMode.BUY ? fromValue : toValue;

    const data: CreateOrderRequestQuery = {
      type: orderMode as MarketModeType,
      fromAsset: { type: _fromAsset.type as string, address: _fromAsset.meta?.address || "" },
      toAsset: { type: _toAsset.type as string, address: _toAsset.meta?.address || "" },
      fromValue: Number(_fromValue),
      toValue: Number(_toValue),
    };

    const orderPromise = confirmOrder(data);
    toast
      .promise(orderPromise, {
        loading: t("ORDER_CONFIRM.LOADING"),
        error: t("ORDER_CONFIRM.ERROR"),
        success: t("ORDER_CONFIRM.SUCCESS"),
      })
      .then((order) => sendTransaction(order?.rawTxn))
      .finally(() => {
        navigate(MarketRoute.index, { replace: true });
      });
  };

  return (
    <>
      <ShowMainButton hidden={!isShowMainButton} title={t("CREATE_AD")} onClick={onConfirmClick}>
        <ConfirmCreateOrderPage
          fromAsset={fromAsset}
          fromValue={formatTokenValue(Number(fromValue))}
          orderExpiredTime={ORDER_EXPIRED_TIME}
          orderMode={orderMode}
          toAsset={toAsset}
          toValue={formatTokenValue(Number(toValue))}
        />
      </ShowMainButton>
      {PincodeModalComponent}
    </>
  );
};
