import type { TitanAsset } from "@/hooks/useSwapAssets";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useSetAtom } from "jotai";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { cn } from "@arc/ui/cn";
import { SwapPage } from "@arc/ui/features/swap/swap-page";
import { Image } from "@arc/ui/image";
import { Skeleton } from "@arc/ui/skeleton";
import { TokenAmountInput } from "@arc/ui/token-input";

import { COMMISSION_ADDRESS } from "@/api/titan";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { SwapAssetsModal } from "@/components/Swap/SwapAssetsModal";
import { ARC_JETTON_ADDRESS, BNK_JETTON_ADDRESS, TETHER_USDT_ADDRESS } from "@/constants/tokens";
import { useSwapAssets } from "@/hooks/useSwapAssets";
import { useSwapTransaction } from "@/pages/Swap/useSwapTransaction";
import { formatToNano } from "@/utils/format";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { useSwapQoute } from "./useSwapQoute";

const preferredTokens = [BNK_JETTON_ADDRESS, ARC_JETTON_ADDRESS, TETHER_USDT_ADDRESS];

export const Swap = () => {
  const { t } = useTranslation("swap");
  const showMenu = useSetAtom(showMenuAtom);
  const { formatCurrency, formatFromNano, formatTokenValue } = useFormatter();
  const { quoteData, isLoading: isQuoteDataLoading, isError, setSwapQuoteParams } = useSwapQoute();

  const { isLoading: isTransactionLoading, prepareSwapTransaction, PincodeModalComponent } = useSwapTransaction();

  const { assetsList, isLoading } = useSwapAssets();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalType, setModalType] = useState<"send" | "receive">();
  const [searchValue, setSearchValue] = useState<string>("");

  const activeWallet = useTonWallet();

  const [sendAssetAddress, setSendAssetAddress] = useQueryState("send", {
    defaultValue: "",
    throttleMs: 320,
  });

  const [receiveAssetAddress, setReceiveAssetAddress] = useQueryState("receive", {
    defaultValue: "",
    throttleMs: 320,
  });

  const [sendAmount, setSendAmount] = useQueryState("sendAmount", {
    defaultValue: "0",
    throttleMs: 320,
  });

  const [receiveAmount, setReceiveAmount] = useState("0");

  const sendAsset = useMemo(
    () =>
      assetsList.find((_asset) => (sendAssetAddress ? _asset.address === sendAssetAddress : _asset.type === "native")),
    [assetsList, sendAssetAddress],
  );

  const receiveAsset = useMemo(
    () =>
      assetsList.find((_asset) =>
        receiveAssetAddress
          ? _asset.address === receiveAssetAddress
          : preferredTokens.find((address) => address === _asset.address),
      ),
    [assetsList, receiveAssetAddress],
  );

  const sendAssetAmountInUSD = useMemo(
    () => formatCurrency(Number(sendAmount || 0) * Number(sendAsset?.priceUsd || 0)),
    [sendAmount, sendAsset?.priceUsd, formatCurrency],
  );

  const receiveAssetAmountInUSD = useMemo(
    () => formatCurrency(Number(receiveAmount || 0) * Number(receiveAsset?.priceUsd || 0)),
    [receiveAmount, receiveAsset?.priceUsd, formatCurrency],
  );

  const sendAssetBalance = useMemo(
    () => Number(formatFromNano(sendAsset?.balance, sendAsset?.decimals)),
    [sendAsset, formatFromNano],
  );

  const isEnoughBalance = useMemo(() => sendAssetBalance >= Number(sendAmount), [sendAssetBalance, sendAmount]);

  const exchangeRate = useMemo(
    () =>
      `1 ${sendAsset?.symbol} = ${(Number(sendAsset?.priceUsd) / Number(receiveAsset?.priceUsd)).toFixed(receiveAsset?.decimals)} ${receiveAsset?.symbol}`,
    [sendAsset, receiveAsset],
  );

  const swapInfo = useMemo(
    () =>
      quoteData && Number(receiveAmount) && !isQuoteDataLoading
        ? {
            minReceived: Number(formatFromNano(quoteData.minimumAmountOut, receiveAsset?.decimals)),
            priceImpact: quoteData.weightedPriceImpact,
            blockchainFee: Number(formatFromNano(quoteData.estimatedGasCost, 9)),
          }
        : {},

    [quoteData, receiveAsset, receiveAmount, isQuoteDataLoading, formatFromNano],
  );

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSearchValue("");
  };

  const handleOpenAssetModal = (mode: "send" | "receive") => {
    setModalType(mode);
    setIsModalOpen(true);
  };

  const filteredModalAssets = useMemo(() => {
    if (!searchValue) return assetsList;

    const _searchValue = searchValue.toLowerCase() === "usdt" ? "usd" : searchValue;

    return assetsList.filter((_asset: TitanAsset) => _asset.name.toLowerCase().includes(_searchValue.toLowerCase()));
  }, [searchValue, assetsList]);

  const setAssetAddress = useCallback(
    (address: string) => {
      if (modalType === "send") {
        setSendAssetAddress(address);
        setSendAmount("0");
        setReceiveAmount("0");
      } else if (modalType === "receive") {
        setReceiveAssetAddress(address);
      }
      handleModalClose();
    },
    [modalType, setSendAssetAddress, setReceiveAssetAddress, setSendAmount, setReceiveAmount],
  );

  const handleReverse = useCallback(() => {
    if (receiveAsset && sendAsset) {
      setSendAssetAddress(receiveAsset?.address);
      setReceiveAssetAddress(sendAsset?.address);
      setSendAmount(receiveAmount);
    }
  }, [receiveAsset, sendAsset, setSendAssetAddress, setReceiveAssetAddress, setSendAmount, receiveAmount]);

  useEffect(() => {
    if (Number.isNaN(sendAmount) || Number(sendAmount) === 0 || isError) {
      setReceiveAmount("0");
    } else if (!isQuoteDataLoading) {
      setReceiveAmount(formatFromNano(quoteData?.expectedAmountOut, receiveAsset?.decimals).toString());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isQuoteDataLoading, sendAmount, receiveAsset, quoteData, formatFromNano, isError, isEnoughBalance]);

  useEffect(() => {
    if (sendAsset && receiveAsset) {
      setSwapQuoteParams({
        inputMint: sendAsset.address,
        outputMint: receiveAsset.address,
        amount: formatToNano(sendAmount || 0, sendAsset.decimals),
      });
    }
  }, [receiveAsset, sendAmount, sendAsset, setSwapQuoteParams, activeWallet]);

  const sendTransaction = useCallback(() => {
    if (sendAsset && receiveAsset && isEnoughBalance) {
      prepareSwapTransaction({
        inputMint: sendAsset.address,
        outputMint: receiveAsset.address,
        amount: formatToNano(sendAmount || 0, sendAsset.decimals),
        senderAddress: activeWallet?.address,
        referralAddress: COMMISSION_ADDRESS,
        maxEdgeLength: 1,
        maxSplitPaths: 1,
        referralBps: 100,
        dexs: "DeDust,StonFi_v2",
      });
    }
  }, [receiveAsset, sendAmount, sendAsset, isEnoughBalance, prepareSwapTransaction, activeWallet]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ShowMainButton
      disabled={!isEnoughBalance || Number(receiveAmount) === 0 || isLoading || isQuoteDataLoading}
      hidden={isModalOpen}
      loading={isLoading || isQuoteDataLoading || isTransactionLoading}
      title={t("SWAP")}
      onClick={sendTransaction}
    >
      <SwapPage
        exchangeRate={exchangeRate}
        isLoading={isQuoteDataLoading}
        receiveAssetAmountInUSD={receiveAssetAmountInUSD}
        receiveAssetIcon={
          receiveAsset && <Image alt={receiveAsset.symbol} className="h-6 w-6 rounded-full" src={receiveAsset.image} />
        }
        receiveAssetIsLoading={!receiveAsset}
        receiveAssetSymbol={receiveAsset?.symbol}
        receiveInput={
          (isQuoteDataLoading && <Skeleton className="" rounded="md" size="title-1" />) || (
            <div
              className={cn(
                "text text-text placeholder:text-text-secondary mt-2 flex-grow bg-transparent text-[30px] font-medium outline-none",
              )}
            >
              {receiveAmount}
            </div>
          )
        }
        //
        sendAssetAmountInUSD={sendAssetAmountInUSD}
        sendAssetBalance={formatTokenValue(sendAssetBalance)}
        sendAssetIcon={
          sendAsset && <Image alt={sendAsset.symbol} className="h-6 w-6 rounded-full" src={sendAsset.image} />
        }
        sendAssetIsLoading={!sendAsset}
        sendAssetSymbol={sendAsset?.symbol}
        sendInput={
          <TokenAmountInput
            className={cn(
              "text text-text placeholder:text-text-secondary flex-grow bg-transparent text-[30px] font-medium outline-none",
              {
                "text-negative caret-text": !isEnoughBalance || (isError && Number(sendAmount) > 0),
              },
            )}
            decimals={sendAsset?.decimals}
            disableStyle
            value={sendAmount}
            onChange={setSendAmount}
          />
        }
        swapInfo={swapInfo}
        onClearClick={() => {
          setSendAmount("0");
        }}
        onMaxClick={() => {
          if (!sendAssetBalance) return;
          setSendAmount((sendAssetBalance - 0.1).toFixed(9));
        }}
        onReceiveAssetClick={() => handleOpenAssetModal("receive")}
        onReverce={handleReverse}
        onSendAssetClick={() => handleOpenAssetModal("send")}
      />
      {PincodeModalComponent}

      <SwapAssetsModal
        filteredModalAssets={filteredModalAssets}
        handleModalClose={handleModalClose}
        isModalOpen={isModalOpen}
        searchValue={searchValue}
        setAssetAddress={setAssetAddress}
        onSearchChange={setSearchValue}
      />
    </ShowMainButton>
  );
};
