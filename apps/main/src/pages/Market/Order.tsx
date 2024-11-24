import { useCallback, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai";

import { OrderPage } from "@arc/ui/features/market/order-page";

import { useExecuteOrderMutation } from "@/api/market/useExecuteOrderMutation";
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

  const { sendTransaction, PincodeModalComponent } = useTransaction();
  const { mutateAsync: executeOrder } = useExecuteOrderMutation();

  const { mode, order } = location.state;

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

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
  }, [mode, t]);

  const onConfirmClick = useCallback(async () => {
    if (order) {
      try {
        toast.loading(t("MARKET.ORDER.EXECUTE.LOADING"), { id: "execute-order" });

        const txData = await executeOrder(order.uuid);

        toast("Order has been reserved", { id: "execute-order" });

        if (!txData) throw new Error("data is undefined");

        await sendTransaction(txData);

        navigate(MarketRoute.index, { replace: true });
      } catch {
        toast.error(t("MARKET.ORDER.EXECUTE.ERROR"), { id: "execute-order" });
      }
    }
  }, [order, executeOrder, t, sendTransaction, navigate]);

  if (!order || !mode) {
    return null;
  }

  return (
    <ShowMainButton hidden={false} title={t("MARKET.CONFIRM")} onClick={onConfirmClick}>
      <OrderPage formatTokenValue={formatTokenValue} mode={mode} order={order} textData={textData} translate={t} />
      {PincodeModalComponent}
    </ShowMainButton>
  );
};
