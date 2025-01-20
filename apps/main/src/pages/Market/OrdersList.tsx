import type { MarketOrderDTO } from "@/api/market/useMyOrders";

import { useCallback } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { OrdersListPage } from "@arc/ui/features/market/orders-list-page";

import { useAssets } from "@/api/market/useAssets";
import { useInfinityOrders } from "@/api/market/useInfinityOrders";
import { useAssetsModal } from "@/components/Market/useAssetsModal";
import { AppRoute } from "@/constants/routes";
import { useInfinityScroll } from "@/hooks/useInfinityScroll";
import { useFormatter } from "@/utils/hooks/useFormatter";

export const OrdersList = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { formatTokenValue } = useFormatter();
  const { data: marketSupportedAssets } = useAssets();

  const [mode] = useQueryState("mode", {
    defaultValue: "buy",
  });

  const [fromAsset, setFromAsset] = useQueryState<string | null>("fromAsset", {
    defaultValue: null,
    parse: (value) => value || null,
  });

  const [toAsset, setToAsset] = useQueryState<string | null>("toAsset", {
    defaultValue: null,
    parse: (value) => value || null,
  });

  const [fromAmount, setfromAmount] = useQueryState("fromAmount", {
    defaultValue: "",
    throttleMs: 340,
  });

  const {
    data: orders,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfinityOrders({ orderType: mode, fromAsset, toAsset, fromAmount });

  const { LoaderComponent } = useInfinityScroll({ fetchNextPage, hasNextPage, isFetchingNextPage });

  const handleChangeAmount = useCallback(
    (value: string) => {
      setfromAmount(value);
    },
    [setfromAmount],
  );

  const handleOrderClick = useCallback(
    (order: MarketOrderDTO) => {
      navigate(order.uuid, {
        state: {
          mode,
          order,
        },
      });
    },
    [navigate, mode],
  );

  const { promptAsset, AssetsModalComponent } = useAssetsModal({
    assetsAddresses: marketSupportedAssets?.assets.map((asset) => asset.meta?.address || "") || [],
  });

  const handleFromAssetClick = useCallback(async () => {
    const asset = await promptAsset({ showResetButtonOverride: !!fromAsset });

    setFromAsset(asset?.address || null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promptAsset, fromAsset]);

  const handleToAssetClick = useCallback(async () => {
    const asset = await promptAsset({ showResetButtonOverride: !!toAsset });

    setToAsset(asset?.address || null);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promptAsset, toAsset]);

  const handleOrderInformationClick = useCallback(
    (addr?: string) => {
      if (!addr) {
        toast.error(t("ERRORS.CANT_FETCH"));
      }

      navigate(AppRoute.nfts + "/" + addr);
    },
    [navigate, t],
  );

  const fromAssetData = fromAsset
    ? marketSupportedAssets?.assets?.find((asset) =>
        asset.meta?.address ? Address.parse(asset.meta?.address).equals(Address.parse(fromAsset)) : undefined,
      )
    : undefined;

  const toAssetData = toAsset
    ? marketSupportedAssets?.assets?.find((asset) =>
        asset.meta?.address ? Address.parse(asset.meta?.address).equals(Address.parse(toAsset)) : undefined,
      )
    : undefined;

  return (
    <>
      <OrdersListPage
        // TODO: избавиться от передачи проппом formatTokenValue, наверное вынесем utils в отеднльный слой packages с обязательным tree-shaking?
        formatTokenValue={formatTokenValue}
        fromAmount={fromAmount}
        fromAsset={fromAssetData}
        loaderComponent={LoaderComponent}
        mode={mode}
        orders={orders}
        toAsset={toAssetData}
        //
        onChangeAmountFilter={handleChangeAmount}
        onFromAssetClick={handleFromAssetClick}
        onOrderClick={handleOrderClick}
        onOrderInformationClick={handleOrderInformationClick}
        onToAssetClick={handleToAssetClick}
      />

      {AssetsModalComponent}
    </>
  );
};
