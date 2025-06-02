import { useCallback, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai";

import { Trans, useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { type DeDustAsset, useAssetsList } from "@arc/shared/api/deDust/useAssetsList";
import { useExecuteOrderMutation } from "@arc/shared/api/market/useExecuteOrderMutation";
import { BNK_JETTON_ADDRESS, NATIVE_TON_ADDRESS } from "@arc/shared/constants/tokens";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { OrderPage } from "@arc/ui/features/market/order-page";
import { KeySquareIcon } from "@arc/ui/icons/key-square";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { AppRoute, MarketRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";
import { formatFromNano } from "@arc/shared/utils/format";

export const Order: React.FC = () => {
  const { t } = useTranslation("market");
  const navigate = useNavigate();
  const location = useLocation();
  const activeWallet = useTonWallet();

  const showMenu = useSetAtom(showMenuAtom);

  const { formatTokenValue } = useFormatter();
  const { data: mainAssets } = useAssetsList(activeWallet?.address);

  const { sendTransaction, PincodeModalComponent } = useTransaction();
  const { mutateAsync: executeOrder } = useExecuteOrderMutation();

  const { mode, order } = location.state;
  const hasEnoughBalance = useMemo(() => {
    if (!mainAssets || !activeWallet || !order) return false;

    const assetAddress = order.fromAsset.type === "ton" ? NATIVE_TON_ADDRESS : order.fromAsset.meta?.address;

    const userAsset = mainAssets.find(
      (asset: DeDustAsset) => order.fromAsset.type === "ton" ? NATIVE_TON_ADDRESS : asset.asset.address === assetAddress,
    );
    if (!userAsset) return false;

    const requiredAmount = parseFloat(order.fromValue.toString() || "0");
    console.log(requiredAmount)
    const formattedAmount = order.fromAsset.meta?.address === BNK_JETTON_ADDRESS ? userAsset.balance : formatFromNano(userAsset.balance, 9);
    console.log(formattedAmount)
    const availableAmount = formattedAmount === "N/A" ? 0 : formattedAmount;

    return availableAmount >= requiredAmount;
  }, [mainAssets, activeWallet, order]);

  // useEffect(() => {
  //   console.log(mainAssets);
  // }, [mainAssets]);


  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  const onConfirmClick = useCallback(async () => {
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

  const onNftClick = useCallback(
    (address: string) => {
      navigate(AppRoute.nfts + "/" + address);
    },
    [navigate],
  );

  if (!order || !mode) {
    return null;
  }


  return (
    <ShowMainButton disabled={!hasEnoughBalance} title={t("CONFIRM")} onClick={onConfirmClick}>
      <OrderPage
        fromValue={formatTokenValue(order.fromValue)}
        mode={mode}
        order={order}
        toValue={formatTokenValue(order.toValue)}
        onNftClick={onNftClick}
      />
      {PincodeModalComponent}
    </ShowMainButton>
  );
};
