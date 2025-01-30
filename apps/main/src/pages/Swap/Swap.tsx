import type { TxParams } from "@/hooks/useTransaction";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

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
import { useTitanQuoteAndMessage } from "@/api/titan/useTitanQuoteAndMessage";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { SwapAssetsModal } from "@/components/Swap/SwapAssetsModal";
import { AppRoute } from "@/constants/routes";
import { NATIVE_TON_ADDRESS, TETHER_USDT_ADDRESS } from "@/constants/tokens";
import { useSwapAssets } from "@/hooks/useSwapAssets";
import { useTransaction } from "@/hooks/useTransaction";
import { formatToNano } from "@/utils/format";
import { useFormatter } from "@/utils/hooks/useFormatter";

import { useSwapQoute } from "./useSwapQoute";

export const Swap = () => {
  const { t } = useTranslation("swap");
  const navigate = useNavigate();
  const activeWallet = useTonWallet();
  const showMenu = useSetAtom(showMenuAtom);
  const { formatCurrency, formatFromNano, formatTokenValue } = useFormatter();
  const { quote, isLoading: isQuoteDataLoading, isError, setSwapQuoteParams } = useSwapQoute();
  const {
    data: quoteAndMessages,
    mutate: getQuoteAndMessages,
    isPending: isTransactionPending,
    isSuccess: isQuoteAndMessagesLoaded,
    isError: isQueryError,
  } = useTitanQuoteAndMessage(activeWallet?.address);

  const { sendTransaction, PincodeModalComponent } = useTransaction();

  const { assetsList, isLoading } = useSwapAssets();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalType, setModalType] = useState<"send" | "receive">();
  const [receiveAmount, setReceiveAmount] = useState<number>(0);

  const [sendAssetAddress, setSendAssetAddress] = useQueryState("send", {
    defaultValue: NATIVE_TON_ADDRESS,
    throttleMs: 320,
  });

  const [receiveAssetAddress, setReceiveAssetAddress] = useQueryState("receive", {
    defaultValue: TETHER_USDT_ADDRESS,
    throttleMs: 320,
  });

  const [sendAmount, setSendAmount] = useQueryState("sendAmount", {
    defaultValue: "",
    throttleMs: 320,
  });

  const quoteData = useMemo(() => (Number(sendAmount) > 0 ? quote : undefined), [sendAmount, quote]);

  const sendAsset = useMemo(
    () => assetsList.find((_asset) => sendAssetAddress && _asset.address === sendAssetAddress),
    [assetsList, sendAssetAddress],
  );

  const receiveAsset = useMemo(
    () => assetsList.find((_asset) => receiveAssetAddress && _asset.address === receiveAssetAddress),
    [assetsList, receiveAssetAddress],
  );

  const sendAssetAmountInUSD = useMemo(
    () => sendAmount && formatCurrency(Number(sendAmount) * Number(sendAsset?.price || 0)),
    [sendAmount, sendAsset?.price, formatCurrency],
  );

  const receiveAssetAmountInUSD = useMemo(
    () => (receiveAmount && formatCurrency(Number(receiveAmount || 0) * Number(receiveAsset?.price || 0))) || "",
    [receiveAmount, receiveAsset?.price, formatCurrency],
  );

  const availableBalance = useMemo(() => (sendAsset?.balance && sendAsset.balance - 0.1) || 0, [sendAsset?.balance]);

  const isEnoughBalance = useMemo(
    () => sendAsset && availableBalance >= Number(sendAmount),
    [sendAsset, sendAmount, availableBalance],
  );

  const exchangeRate = useMemo(
    () =>
      `1 ${sendAsset?.symbol} = ${(Number(sendAsset?.price) / Number(receiveAsset?.price)).toFixed(receiveAsset?.decimals)} ${receiveAsset?.symbol}`,
    [sendAsset, receiveAsset],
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

  useEffect(() => {
    if (sendAsset && receiveAsset) {
      setSwapQuoteParams({
        inputMint: sendAsset.address,
        outputMint: receiveAsset.address,
        amount: formatToNano(sendAmount || 0, sendAsset.decimals),
        maxEdgeLength: 1,
        maxSplitPaths: 1,
      });
    }
  }, [receiveAsset, sendAmount, sendAsset, setSwapQuoteParams]);

  const prepareSwapTransaction = useCallback(() => {
    if (sendAsset && receiveAsset && isEnoughBalance) {
      getQuoteAndMessages({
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
  }, [receiveAsset, sendAmount, sendAsset, isEnoughBalance, activeWallet, getQuoteAndMessages]);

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
    if (isQueryError) toast.error(t("ERRORS.QUOTE"), { id: "quote-error" });
  }, [isQueryError, t]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ShowMainButton
      disabled={!isEnoughBalance || receiveAmount === 0 || isLoading || isQuoteDataLoading}
      hidden={isModalOpen}
      loading={isLoading || isQuoteDataLoading || isTransactionPending}
      title={t("SWAP")}
      onClick={prepareSwapTransaction}
    >
      <SwapPage
        blockchainFee={
          receiveAmount && quoteData?.estimatedGasCost && Number(formatFromNano(quoteData?.estimatedGasCost, 9))
        }
        exchangeRate={exchangeRate}
        isLoading={isQuoteDataLoading}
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
          (isQuoteDataLoading && <Skeleton className="" rounded="md" size="title-1" />) || (
            <div
              className={cn(
                "text mt-2 flex-grow bg-transparent text-[30px] font-medium outline-none",
                !receiveAmount && "text-text-secondary",
                receiveAmount && "text-text",
              )}
            >
              {receiveAmount}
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
        showInfo={Number(sendAmount) > 0 && !isQuoteDataLoading}
        onClearClick={() => {
          setSendAmount("0");
        }}
        onMaxClick={() => {
          if (!availableBalance) return;
          setSendAmount(availableBalance.toFixed(sendAsset?.decimals));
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
