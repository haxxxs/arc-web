import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai";

import { OrderPage } from "@arc/ui/features/market/order-page";

import { useExecuteOrderMutation } from "@/api/market/useExecuteOrderMutation";
import { MarketModeType, MarketOrderDTO } from "@/api/market/useMyOrders";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { MarketRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { MarketMode } from "./CreateOrder";

export const Order: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const showMenu = useSetAtom(showMenuAtom);
  const { formatTokenValue } = useFormatter();
  const { sendTransaction } = useTransaction();
  const { mutateAsync: executeOrder } = useExecuteOrderMutation();

  const [mode, setMode] = useState<MarketModeType>();
  const [order, setOrder] = useState<MarketOrderDTO | undefined>();

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  useEffect(() => {
    const { order, mode } = location.state;
    setOrder(order);
    setMode(mode);
  }, []);

  const textData = useMemo(() => {
    if (mode) {
      return mode === MarketMode.BUY
        ? {
            fromTitle: t("MARKET.ORDER_CONFIRM.YOU_BUY"),
            toTitle: t("MARKET.ORDER_CONFIRM.YOU_PAY"),
          }
        : {
            fromTitle: t("MARKET.ORDER_CONFIRM.YOU_SELL"),
            toTitle: t("MARKET.ORDER_CONFIRM.YOU_RECEIVE"),
          };
    }
    return {};
  }, [mode]);

  const onConfirmClick = useCallback(async () => {
    if (order) {
      const txData = await executeOrder(order.uuid);
      await sendTransaction(txData);
      navigate(MarketRoute.index, { replace: true });
    }
  }, [order]);

  if (!order || !mode) {
    return null;
  }

  return (
    <ShowMainButton hidden={false} title={t("MARKET.CONFIRM")} onClick={onConfirmClick}>
      <OrderPage translate={t} formatTokenValue={formatTokenValue} textData={textData} order={order} mode={mode} />
    </ShowMainButton>
  );
};
