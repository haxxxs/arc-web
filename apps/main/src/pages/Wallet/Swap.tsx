import type { TitanAsset } from "@/hooks/useSwapData";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { cn } from "@arc/ui/cn";
import { SwapPage } from "@arc/ui/features/wallet/swap-page";
import { TokenAmountInput } from "@arc/ui/token-input";

import { COMMISSION_ADDRESS } from "@/api/titan";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { SwapAssetsModal } from "@/components/Swap/SwapAssetsModal";
import { useSwapData } from "@/hooks/useSwapData";
import { useSwapTransaction } from "@/hooks/useSwapTransaction";
import { formatToNano } from "@/utils/format";
import { useFormatter } from "@/utils/hooks/useFormatter";

export const Swap = () => {
  const { t } = useTranslation("swap");
  const showMenu = useSetAtom(showMenuAtom);
  const { formatCurrency, formatFromNano, formatTokenValue } = useFormatter();
  const { quoteData, setSwapQuoteParams, sendSwapTransaction, PincodeModalComponent } = useSwapTransaction();

  const {
    assetsList,
    sendAsset,
    receiveAsset,
    sendAmount,
    receiveAmount,
    setSendAssetAddress,
    setReceiveAssetAddress,
    setSendAmount,
    setReceiveAmount,
    isLoading,
  } = useSwapData();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalType, setModalType] = useState<"send" | "receive">();
  const [searchValue, setSearchValue] = useState<string>("");

  const activeWallet = useTonWallet();

  const sendAssetAmountInUSD = useMemo(
    () => Number(sendAmount || 0) * Number(sendAsset?.priceUsd || 0),
    [sendAmount, sendAsset?.priceUsd],
  );

  const receiveAssetAmountInUSD = useMemo(
    () => Number(receiveAmount || 0) * Number(receiveAsset?.priceUsd || 0),
    [receiveAmount, receiveAsset?.priceUsd],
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

  const cleanReceiveAmount = useMemo(
    () =>
      quoteData?.quote
        ? formatCurrency(
            Number(formatFromNano(quoteData.quote.minimumAmountOut, receiveAsset?.decimals)) *
              Number(receiveAsset?.priceUsd),
          )
        : 0,
    [quoteData?.quote, receiveAsset, formatFromNano, formatCurrency],
  );

  useEffect(() => {
    if (sendAsset && receiveAsset) {
      setSwapQuoteParams({
        inputMint: sendAsset.address,
        outputMint: receiveAsset.address,
        amount: formatToNano(sendAmount, sendAsset.decimals),
        senderAddress: activeWallet?.address,
        referralAddress: COMMISSION_ADDRESS,
        referralBps: 100,
        dexs: "DeDust,StonFi_v2",
      });
    }
  }, [receiveAsset, sendAmount, sendAsset, setSwapQuoteParams, activeWallet]);

  const handleChangeReceiveAmount = (value: string) => {
    setReceiveAmount(value);
    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) return;

    const calulatedSendAmount = (numericValue * Number(receiveAsset?.priceUsd)) / Number(sendAsset?.priceUsd);

    const formatedSendValue = calulatedSendAmount.toFixed(sendAsset?.decimals);

    setSendAmount((Number(formatedSendValue) && formatedSendValue) || "0");
  };

  const handleChangeSendAmount = (value: string) => {
    setSendAmount(value);

    const numericValue = Number(value);
    if (Number.isNaN(numericValue) || value === "") {
      setReceiveAmount("0");
      return;
    }

    const calulatedReceiveAmount = (numericValue * Number(sendAsset?.priceUsd)) / Number(receiveAsset?.priceUsd);
    const formatedReceiveAmount = calulatedReceiveAmount.toFixed(receiveAsset?.decimals);

    setReceiveAmount((Number(formatedReceiveAmount) && formatedReceiveAmount) || "0");
  };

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
    return assetsList.filter((_asset: TitanAsset) => _asset.name.toLowerCase().includes(searchValue.toLowerCase()));
  }, [searchValue, assetsList]);

  const setAssetAddress = useCallback(
    (address: string) => {
      if (modalType === "send") {
        setSendAssetAddress(address);
      } else if (modalType === "receive") {
        setReceiveAssetAddress(address);
      }
      setSendAmount("0");
      setReceiveAmount("0");
      handleModalClose();
    },
    [modalType, setSendAssetAddress, setReceiveAssetAddress, setSendAmount, setReceiveAmount],
  );

  const handleReverse = useCallback(() => {
    if (receiveAsset && sendAsset) {
      setSendAssetAddress(receiveAsset?.address);
      setReceiveAssetAddress(sendAsset?.address);
    }
  }, [sendAsset, receiveAsset, setSendAssetAddress, setReceiveAssetAddress]);

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ShowMainButton
      disabled={!isEnoughBalance || Number(receiveAmount) === 0}
      hidden={isModalOpen}
      loading={isLoading}
      title={t("SWAP")}
      onClick={sendSwapTransaction}
    >
      <SwapPage
        cleanReceiveAmount={`$${cleanReceiveAmount}`}
        exchangeRate={exchangeRate}
        receiveAssetAmountInUSD={receiveAssetAmountInUSD}
        receiveAssetIcon={<img alt={receiveAsset?.symbol} className="h-6 w-6 rounded-full" src={receiveAsset?.image} />}
        receiveAssetIsLoading={!receiveAsset}
        receiveAssetSymbol={receiveAsset?.symbol}
        receiveInput={
          <TokenAmountInput
            className={cn(
              "text text-text placeholder:text-text-secondary flex-grow bg-transparent text-[30px] font-medium outline-none",
            )}
            decimals={receiveAsset?.decimals}
            disableStyle
            value={receiveAmount}
            onChange={handleChangeReceiveAmount}
          />
        }
        //
        sendAssetAmountInUSD={sendAssetAmountInUSD}
        sendAssetBalance={formatTokenValue(sendAssetBalance)}
        sendAssetIcon={<img alt={sendAsset?.symbol} className="h-6 w-6 rounded-full" src={sendAsset?.image} />}
        sendAssetIsLoading={!sendAsset}
        sendAssetSymbol={sendAsset?.symbol}
        sendInput={
          <TokenAmountInput
            className={cn(
              "text text-text placeholder:text-text-secondary flex-grow bg-transparent text-[30px] font-medium outline-none",
              {
                "text-negative caret-text": !isEnoughBalance,
              },
            )}
            decimals={sendAsset?.decimals}
            disableStyle
            value={sendAmount}
            onChange={handleChangeSendAmount}
          />
        }
        onClearClick={() => {
          handleChangeSendAmount("0");
        }}
        onHalfClick={() => {
          if (!sendAssetBalance) return;
          handleChangeSendAmount((sendAssetBalance / 2).toFixed(9));
        }}
        onMaxClick={() => {
          if (!sendAssetBalance) return;
          handleChangeSendAmount((sendAssetBalance - 0.1).toFixed(9));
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
