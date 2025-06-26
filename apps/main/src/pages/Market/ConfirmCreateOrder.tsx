import type { AssetType } from "@/components/Market/useAssetsModal";
import type { CreateOrderRequestQuery, MarketModeType } from "@arc/shared/api/market/useMyOrders";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useSetAtom } from "jotai";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { useCreateOrderMutation } from "@arc/shared/api/market/useCreateOrderMutation";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { isValidAddress } from "@arc/shared/utils/isValidAddress";
import { ConfirmCreateOrderPage } from "@arc/ui/features/market/confirm-create-order-page";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { AssetTypes } from "@/components/Market/useAssetsModal";
import { ORDER_EXPIRED_TIME } from "@/constants/market";
import { MarketRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";

import { useMarketAsset } from "./useMarketAsset";

export const ConfirmCreateOrder: React.FC = () => {
  const { t } = useTranslation("market");

  const navigate = useNavigate();
  const showMenu = useSetAtom(showMenuAtom);
  const { formatTokenValue } = useFormatter();

  const [isHiddenOrder, setIsHiddenOrder] = useState(false);

  const [firstAssetAddress] = useQueryState("firstAssetAddress", {
    parse: (value) => (isValidAddress(value) ? value : null),
  });
  const [secondAssetAddress] = useQueryState("secondAssetAddress", {
    parse: (value) => (isValidAddress(value) ? value : null),
  });
  const [firstAssetAmount] = useQueryState("firstAssetAmount", { defaultValue: "" });
  const [secondAssetAmount] = useQueryState("secondAssetAmount", { defaultValue: "" });
  const [orderMode] = useQueryState("orderMode", {
    parse: () => "sell" as MarketModeType,
  });

  const [firstAssetType] = useQueryState<AssetType>("firstAssetType", {
    defaultValue: AssetTypes.JETTON,
    parse: (value) => (["jetton", "nft"].includes(value) ? (value as AssetType) : AssetTypes.JETTON),
  });
  const [secondAssetType] = useQueryState<AssetType>("secondAssetType", {
    defaultValue: AssetTypes.JETTON,
    parse: (value) => (["jetton", "nft"].includes(value) ? (value as AssetType) : AssetTypes.JETTON),
  });

  const { data: firstAsset } = useMarketAsset({
    type: firstAssetType,
    address: firstAssetAddress || "",
  });

  const { data: secondAsset } = useMarketAsset({
    type: secondAssetType,
    address: secondAssetAddress || "",
  });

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
      hidden: isHiddenOrder,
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

  if (!orderMode) {
    throw new Error("LogicError: no order mode");
  }

  return (
    <>
      <ShowMainButton hidden={!isIdle} title={t("CREATE_AD")} onClick={onConfirmClick}>
        <ConfirmCreateOrderPage
          firstAsset={firstAsset}
          firstAssetAmount={formatTokenValue(Number(firstAssetAmount))}
          //
          isHiddenOrder={isHiddenOrder}
          orderExpiredTime={ORDER_EXPIRED_TIME}
          //
          secondAsset={secondAsset}
          secondAssetAmount={formatTokenValue(Number(secondAssetAmount))}
          onHiddenOrderChange={setIsHiddenOrder}
        />
      </ShowMainButton>

      {PincodeModalComponent}
    </>
  );
};
