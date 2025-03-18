import type { TxParams } from "@/hooks/useTransaction";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useSetAtom } from "jotai";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { useTitanQuoteQuery } from "@arc/shared/api/titan/useTitanQuote";
import { useTitanQuoteAndMessage } from "@arc/shared/api/titan/useTitanQuoteAndMessage";
import { NATIVE_TON_ADDRESS, TETHER_USDT_ADDRESS } from "@arc/shared/constants/tokens";
import { useDebounce } from "@arc/shared/hooks/useDebounce";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { formatToNano } from "@arc/shared/utils/format";
import { isValidAddress } from "@arc/shared/utils/isValidAddress";
import { cn } from "@arc/ui/cn";
import { SwapPage } from "@arc/ui/features/swap/swap-page";
import { Image } from "@arc/ui/image";
import { Skeleton } from "@arc/ui/skeleton";
import { TokenAmountInput } from "@arc/ui/token-input";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { AppRoute } from "@/constants/routes";
import { useTransaction } from "@/hooks/useTransaction";
import { useSwapAssets } from "@/pages/Swap/useSwapAssets";

import { SwapAssetsModal } from "./SwapAssetsModal";

export const Swap = () => {
  const { t } = useTranslation("swap");
  const navigate = useNavigate();
  const showMenu = useSetAtom(showMenuAtom);
  const { formatCurrency, formatFromNano, formatTokenValue } = useFormatter();

  const activeWallet = useTonWallet();
  const { sendTransaction, PincodeModalComponent } = useTransaction();

  // -------------------------------------------------------------------------------------------------------------------

  const { assetsList, isLoading } = useSwapAssets();

  const {
    data: quoteAndMessages,
    mutate: getQuoteAndMessages,
    isPending: isTransactionPending,
    isSuccess: isQuoteAndMessagesLoaded,
  } = useTitanQuoteAndMessage(activeWallet?.address);

  // -------------------------------------------------------------------------------------------------------------------

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalType, setModalType] = useState<"send" | "receive">();

  // TODO: уволить
  const [receiveAmount, setReceiveAmount] = useState<number>(0);

  const [sendAssetAddress, setSendAssetAddress] = useQueryState("send", {
    defaultValue: NATIVE_TON_ADDRESS,
    throttleMs: 320,
    clearOnDefault: false,
    parse: (value) => (isValidAddress(value) ? value : NATIVE_TON_ADDRESS),
  });

  const [receiveAssetAddress, setReceiveAssetAddress] = useQueryState("receive", {
    defaultValue: TETHER_USDT_ADDRESS,
    throttleMs: 320,
    clearOnDefault: false,
    parse: (value) => (isValidAddress(value) ? value : TETHER_USDT_ADDRESS),
  });

  const [sendAmount, setSendAmount] = useQueryState("sendAmount", {
    defaultValue: "",
    throttleMs: 320,
  });

  const debouncedSendAmount = useDebounce(sendAmount, 680);

  const sendAsset = useMemo(
    () => assetsList.find((_asset) => Address.parse(_asset.address).equals(Address.parse(sendAssetAddress))),
    [assetsList, sendAssetAddress],
  );

  const receiveAsset = useMemo(
    () => assetsList.find((_asset) => Address.parse(_asset.address).equals(Address.parse(receiveAssetAddress))),
    [assetsList, receiveAssetAddress],
  );

  const {
    data: quote,
    isFetching: isQuoteDataLoading,
    isError,
  } = useTitanQuoteQuery({
    inputMint: sendAssetAddress,
    outputMint: receiveAssetAddress,
    amount: formatToNano(debouncedSendAmount || 0, sendAsset?.decimals).toString(),
  });

  const quoteData = useMemo(() => (Number(sendAmount) > 0 ? quote : undefined), [sendAmount, quote]);

  const sendAssetAmountInUSD = useMemo(
    () => sendAmount && formatCurrency(Number(sendAmount) * Number(sendAsset?.price || 0)),
    [sendAmount, sendAsset?.price, formatCurrency],
  );

  const receiveAssetAmountInUSD = useMemo(
    () => (receiveAmount && formatCurrency(Number(receiveAmount || 0) * Number(receiveAsset?.price || 0))) || "",
    [receiveAmount, receiveAsset?.price, formatCurrency],
  );

  const isEnoughBalance = useMemo(
    () => sendAsset && sendAsset?.balance >= Number(debouncedSendAmount),
    [sendAsset, debouncedSendAmount],
  );

  const handleOpenAssetModal = (mode: "send" | "receive") => {
    setModalType(mode);
    setIsModalOpen(true);
  };

  const setAssetAddress = useCallback(
    (address: string) => {
      if (modalType === "send") {
        setSendAssetAddress(address);
        setSendAmount("0");
      } else if (modalType === "receive") {
        setReceiveAssetAddress(address);
      }
      setIsModalOpen(false);
    },
    [modalType, setSendAssetAddress, setReceiveAssetAddress, setSendAmount],
  );

  const handleReverse = useCallback(() => {
    if (receiveAsset && sendAsset) {
      setSendAssetAddress(receiveAsset?.address);
      setReceiveAssetAddress(sendAsset?.address);
      setSendAmount(receiveAmount.toString());
    }
  }, [receiveAsset, sendAsset, setSendAssetAddress, setReceiveAssetAddress, setSendAmount, receiveAmount]);

  useEffect(() => {
    if (Number.isNaN(sendAmount) || Number(sendAmount) === 0 || isError) {
      setReceiveAmount(0);
    } else if (!isQuoteDataLoading) {
      setReceiveAmount(Number(formatFromNano(quoteData?.expectedAmountOut, receiveAsset?.decimals)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isQuoteDataLoading, sendAmount, receiveAsset, quoteData, formatFromNano, isError, isEnoughBalance]);

  const prepareSwapTransaction = useCallback(() => {
    if (sendAsset && receiveAsset && isEnoughBalance) {
      getQuoteAndMessages({
        inputMint: sendAsset.address,
        outputMint: receiveAsset.address,
        amount: formatToNano(debouncedSendAmount || 0, sendAsset.decimals),
        senderAddress: activeWallet?.address,
      });
    }
  }, [receiveAsset, debouncedSendAmount, sendAsset, isEnoughBalance, activeWallet, getQuoteAndMessages]);

  useEffect(() => {
    if (isQuoteAndMessagesLoaded && quoteAndMessages?.quote && quoteAndMessages?.messages) {
      const [message] = quoteAndMessages.messages;
      if (message) {
        sendTransaction({
          body: message.payload,
          mode: message.sendMode,
          to: message.address,
          value: BigInt(message.amount),
        } as TxParams).then(() => {
          navigate(AppRoute.wallet);
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteAndMessages, isQuoteAndMessagesLoaded]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showSkeleton = isQuoteDataLoading || debouncedSendAmount !== sendAmount;

  const exchangeRate = useMemo(() => {
    if (showSkeleton) {
      return "";
    }

    if (!sendAsset?.symbol || !receiveAsset?.symbol || !receiveAmount || !sendAmount || Number(sendAmount) === 0) {
      return "";
    }

    const rate = receiveAmount / Number(sendAmount);
    return `1 ${sendAsset.symbol} ~ ${formatTokenValue(rate)} ${receiveAsset.symbol}`;
  }, [showSkeleton, sendAsset?.symbol, receiveAsset?.symbol, receiveAmount, sendAmount, formatTokenValue]);

  const assetPriceIsTooLow = useMemo(() => {
    if (!receiveAsset?.price || !receiveAmount) return false;

    const receiveAmountInUSD = Number(receiveAmount) * Number(receiveAsset?.price);

    return receiveAmountInUSD < 1;
  }, [receiveAsset?.price, receiveAmount]);

  return (
    <ShowMainButton
      disabled={!isEnoughBalance || receiveAmount === 0 || isLoading || showSkeleton || assetPriceIsTooLow}
      hidden={isModalOpen}
      loading={isLoading || showSkeleton || isTransactionPending}
      title={assetPriceIsTooLow ? t("AMOUNT_TOO_LOW") : t("SWAP")}
      onClick={prepareSwapTransaction}
    >
      <SwapPage
        blockchainFee={
          receiveAmount && quoteData?.estimatedGasCost && Number(formatFromNano(quoteData?.estimatedGasCost, 9))
        }
        exchangeRate={exchangeRate}
        isLoading={showSkeleton}
        minReceived={
          receiveAmount && quoteData?.minimumAmountOut
            ? Number(formatFromNano(quoteData?.minimumAmountOut, receiveAsset?.decimals))
            : 0
        }
        priceImpact={receiveAmount && quoteData?.weightedPriceImpact}
        receiveAssetAmountInUSD={receiveAssetAmountInUSD}
        receiveAssetIcon={
          receiveAsset && <Image alt={receiveAsset.symbol} className="h-6 w-6 rounded-full" src={receiveAsset.image} />
        }
        receiveAssetIsLoading={!receiveAsset}
        receiveAssetSymbol={receiveAsset?.symbol}
        receiveInput={
          (showSkeleton && <Skeleton className="" rounded="md" size="title-1" />) || (
            <div
              className={cn(
                "text mt-2 flex-grow bg-transparent text-[30px] font-medium outline-none",
                !receiveAmount && "text-text-secondary",
                receiveAmount && "text-text",
              )}
            >
              {!Number.isNaN(receiveAmount) && receiveAmount}
            </div>
          )
        }
        sendAssetAmountInUSD={sendAssetAmountInUSD}
        sendAssetBalance={formatTokenValue(sendAsset?.balance)}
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
        showInfo={Number(sendAmount) > 0 && !showSkeleton}
        onClearClick={() => {
          setSendAmount("0");
        }}
        onMaxClick={() => {
          setSendAmount(sendAsset?.balance?.toString() || "0");
        }}
        onReceiveAssetClick={() => handleOpenAssetModal("receive")}
        onReverce={handleReverse}
        onSendAssetClick={() => handleOpenAssetModal("send")}
      />
      {PincodeModalComponent}

      <SwapAssetsModal
        assetsList={assetsList}
        handleModalClose={() => setIsModalOpen(false)}
        isModalOpen={isModalOpen}
        setAssetAddress={setAssetAddress}
      />
    </ShowMainButton>
  );
};
