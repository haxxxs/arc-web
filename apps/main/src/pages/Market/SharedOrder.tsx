import { useCallback, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useSetAtom } from "jotai";

import { Trans, useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { type DeDustAsset, useAssetsList } from "@arc/shared/api/deDust/useAssetsList";
import { useExecuteOrderMutation } from "@arc/shared/api/market/useExecuteOrderMutation";
import { useOrderByUuid } from "@arc/shared/api/market/useOrderByUuid";
import { BNK_JETTON_ADDRESS, NATIVE_TON_ADDRESS } from "@arc/shared/constants/tokens";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { formatFromNano } from "@arc/shared/utils/format";
import { OrderPage } from "@arc/ui/features/market/order-page";
import { KeySquareIcon } from "@arc/ui/icons/key-square";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { AppRoute, MarketRoute } from "@/constants/routes";
import { usePlatformFeature } from "@/hooks/platform";
import { useTransaction } from "@/hooks/useTransaction";
import { useOrderShareLink } from "@/utils/generateOrderShareLink";

export const SharedOrder: React.FC = () => {
  const { t } = useTranslation("market");
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();

  const showMenu = useSetAtom(showMenuAtom);
  const { formatTokenValue } = useFormatter();
  const activeWallet = useTonWallet();
  const { generateOrderLink } = useOrderShareLink();
  const { useTelegramData } = usePlatformFeature();
  const telegramData = useTelegramData();
  const currentUsername = telegramData.initData?.user?.username;

  const { data: order } = useOrderByUuid(orderId || null);
  const { data: mainAssets } = useAssetsList(activeWallet?.address);
  const { sendTransaction, PincodeModalComponent } = useTransaction();
  const { mutateAsync: executeOrder } = useExecuteOrderMutation();

  const isOwner = useMemo(() => {
    if (!order || !currentUsername) return false;
    return order.userUsername === currentUsername;
  }, [order, currentUsername]);

  const hasEnoughBalance = useMemo(() => {
    if (!mainAssets || !activeWallet || !order) return false;

    const assetAddress = order.fromAsset.type === "ton" ? NATIVE_TON_ADDRESS : order.fromAsset.meta?.address;

    const userAsset = mainAssets.find(
      (asset: DeDustAsset) => order.fromAsset.type === "ton" ? NATIVE_TON_ADDRESS : asset.asset.address === assetAddress,
    );
    if (!userAsset) return false;

    const requiredAmount = parseFloat(order.fromValue.toString() || "0");
    const formattedAmount = order.fromAsset.meta?.address === BNK_JETTON_ADDRESS ? userAsset.balance : formatFromNano(userAsset.balance, 9);
    const availableAmount = formattedAmount === "N/A" ? 0 : Number(formattedAmount);

    return availableAmount >= requiredAmount;
  }, [mainAssets, activeWallet, order]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  const handleExecuteOrder = useCallback(async () => {
    if (!activeWallet) {
      toast(
        <div>
          <Trans
            components={[
              <Link
                key="secret-key"
                className="text-accent"
                to="/import?mode=secret-key"
                onClick={() => toast.dismiss("execute-order")}
              />,
              <Link
                key="existing"
                className="text-accent"
                to="/import?mode=existing"
                onClick={() => toast.dismiss("execute-order")}
              />,
            ]}
            i18nKey="ORDER.EXECUTE.NO_WALLET_ERROR"
            ns="market"
          />
        </div>,
        { id: "execute-order", duration: 10000, icon: <KeySquareIcon className="stroke-accent h-8 w-8 fill-none" /> },
      );
      return;
    }

    if (order) {
      try {
        toast.loading(t("ORDER.EXECUTE.LOADING"), { id: "execute-order" });

        const txData = await executeOrder(order.uuid);

        toast("Order has been reserved", { id: "execute-order" });

        if (!txData) throw new Error("data is undefined");

        await sendTransaction(txData);

        navigate(MarketRoute.index, { replace: true });
      } catch {
        toast.error(t("ORDER.EXECUTE.ERROR"), { id: "execute-order" });
      }
    }
  }, [order, executeOrder, t, sendTransaction, navigate, activeWallet]);

  const handleShareOrder = useCallback(() => {
    if (!orderId) return;
    const orderUrl = generateOrderLink(orderId);

    try {
      const textarea = document.createElement("textarea");
      textarea.value = orderUrl;
      textarea.style.position = "fixed";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);

      if (success) {
        toast.success(t("ORDER.ORDER_LINK_COPIED"));
      } else {
        toast.error(t("UI.FAILED_TO_COPY"));
      }
    } catch (err) {
      toast.error(t("UI.FAILED_TO_COPY"));
    }
  }, [orderId, generateOrderLink, t]);

  const onNftClick = useCallback(
    (address: string) => {
      navigate(AppRoute.nfts + "/" + address);
    },
    [navigate],
  );

  if (!order) {
    return null;
  }

  const canExecute = !isOwner && activeWallet && hasEnoughBalance;

  const displayOrder = {
    ...order,
    fromAsset: isOwner ? order.fromAsset : order.toAsset,
    toAsset: isOwner ? order.toAsset : order.fromAsset,
    fromValue: isOwner ? order.fromValue : order.toValue,
    toValue: isOwner ? order.toValue : order.fromValue,
  };

  return (
    <>
      <ShowMainButton
        disabled={isOwner ? false : !canExecute}
        title={isOwner ? t("ORDER.SHARE") : t("CONFIRM")}
        onClick={isOwner ? handleShareOrder : handleExecuteOrder}
      >
        <OrderPage
          fromValue={formatTokenValue(displayOrder.fromValue)}
          mode="buy"
          order={displayOrder}
          toValue={formatTokenValue(displayOrder.toValue)}
          onNftClick={onNftClick}
        />
      </ShowMainButton>

      {PincodeModalComponent}
    </>
  );
}; 