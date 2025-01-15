import type { CreateOrderRequestQuery, MarketModeType } from "@/api/market/useMyOrders";

import { useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useSetAtom } from "jotai";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { ConfirmCreateOrderPage } from "@arc/ui/features/market/confirm-create-order-page";

import { useAssets } from "@/api/market/useAssets";
import { useCreateOrderMutation } from "@/api/market/useCreateOrderMutation";
import { useAssetDetails } from "@/api/stonFi/useAssetDetails";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { ORDER_EXPIRED_TIME } from "@/constants/market";
import { MarketRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";
import { useFormatter } from "@/utils/hooks/useFormatter";
import { isValidAddress } from "@/utils/isValidAddress";

import { MarketMode } from "./CreateOrder";

export const ConfirmCreateOrder: React.FC = () => {
  const { t } = useTranslation("market");

  const navigate = useNavigate();
  const showMenu = useSetAtom(showMenuAtom);
  const { formatTokenValue } = useFormatter();

  const [firstAssetAddress] = useQueryState("firstAssetAddress", {
    parse: (value) => (isValidAddress(value) ? value : null),
  });
  const [secondAssetAddress] = useQueryState("secondAssetAddress", {
    parse: (value) => (isValidAddress(value) ? value : null),
  });
  const [firstAssetAmount] = useQueryState("firstAssetAmount", { defaultValue: "" });
  const [secondAssetAmount] = useQueryState("secondAssetAmount", { defaultValue: "" });
  const [orderMode] = useQueryState("orderMode", {
    parse: (value) => (["buy", "sell"].includes(value) ? (value as MarketModeType) : MarketMode.BUY),
  });
  const [firstAssetType] = useQueryState("firstAssetType", { defaultValue: "" });
  const [secondAssetType] = useQueryState("secondAssetType", { defaultValue: "" });

  const { data: marketSupportedAssets } = useAssets();

  const { data: firstAsset, isLoading: isFirstAssetLoading } = useAssetDetails(firstAssetAddress || "");
  const { data: secondAsset, isLoading: isSecondAssetLoading } = useAssetDetails(secondAssetAddress || "");

  const { mutateAsync: confirmOrder, isIdle } = useCreateOrderMutation();

  const { sendTransaction, PincodeModalComponent } = useTransaction();

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onConfirmClick = async () => {
    console.log({
      firstAssetAddress,
      secondAssetAddress,
      firstAssetType,
      secondAssetType,
      firstAssetAmount,
      secondAssetAmount,
      orderMode,
    });
    if (
      !firstAssetAddress ||
      !secondAssetAddress ||
      !firstAssetType ||
      !secondAssetType ||
      !firstAssetAmount ||
      !secondAssetAmount ||
      !orderMode
    ) {
      toast.error(t("ORDER_CONFIRM.ERROR"));
      return;
    }

    const createOrderBody: CreateOrderRequestQuery = {
      type: orderMode,
      fromAsset: { type: firstAssetType, address: firstAssetAddress },
      toAsset: { type: secondAssetType, address: secondAssetAddress },
      fromValue: Number(firstAssetAmount),
      toValue: Number(secondAssetAmount),
    };

    const orderPromise = confirmOrder(createOrderBody);

    toast
      .promise(orderPromise, {
        loading: t("ORDER_CONFIRM.LOADING"),
        error: t("ERRORS.CANT_GENERATE_TRANSACTION"),
        success: t("ORDER_CONFIRM.SUCCESS"),
      })
      .then((order) => sendTransaction(order?.rawTxn))
      .then(() => {
        navigate(MarketRoute.index, { replace: true });
      })
      .catch(() => {
        navigate(-1);
      });
  };

  const firstAssetFormatted = {
    type: firstAssetType,
    asset: firstAsset?.asset,
    balance: firstAsset?.asset.balance,
    isLoading: isFirstAssetLoading,
    isNotSupported: marketSupportedAssets
      ? !marketSupportedAssets?.assets.some((asset) => {
          if (!asset.meta?.address || !firstAssetAddress) return false;
          return Address.parse(asset.meta?.address).equals(Address.parse(firstAssetAddress));
        })
      : false,
  };

  const secondAssetFormatted = {
    type: secondAssetType,
    asset: secondAsset?.asset,
    balance: formatTokenValue(Number(secondAssetAmount)),
    isLoading: isSecondAssetLoading,
    isNotSupported: marketSupportedAssets
      ? !marketSupportedAssets?.assets.some((asset) => {
          if (!asset.meta?.address || !secondAssetAddress) return false;
          return Address.parse(asset.meta?.address).equals(Address.parse(secondAssetAddress));
        })
      : false,
  };

  if (!orderMode) {
    throw new Error("LogicError: no order mode");
  }

  return (
    <>
      <ShowMainButton hidden={!isIdle} title={t("CREATE_AD")} onClick={onConfirmClick}>
        <ConfirmCreateOrderPage
          firstAsset={firstAssetFormatted}
          firstAssetAmount={formatTokenValue(Number(firstAssetAmount))}
          //
          orderExpiredTime={ORDER_EXPIRED_TIME}
          orderMode={orderMode}
          //
          secondAsset={secondAssetFormatted}
          secondAssetAmount={formatTokenValue(Number(secondAssetAmount))}
        />
      </ShowMainButton>

      {PincodeModalComponent}
    </>
  );
};
