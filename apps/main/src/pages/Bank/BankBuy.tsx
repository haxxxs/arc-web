import { useEffect, useMemo } from "react";

import { openLink } from "@telegram-apps/sdk";
import { useSetAtom } from "jotai";
import { useQueryState } from "nuqs";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { useAssetDetails } from "@arc/shared/api/stonFi/useAssetDetails";
import { BLOCKCHAIN_FEE, CONTRACT_FEE } from "@arc/shared/constants/bank";
import { BNK_JETTON_ADDRESS, NATIVE_TON_ADDRESS } from "@arc/shared/constants/tokens";
import { CONTRACT_FEE, BLOCKCHAIN_FEE } from "@arc/shared/constants/bank";import { useAssetBalance } from "@arc/shared/hooks/useAssetBalance";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { cn } from "@arc/ui/cn";
import { Buy } from "@arc/ui/features/bank/buy";
import { TokenAmountInput } from "@arc/ui/token-input";
 
import { useBankContracts } from "@/api/contracts";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";

export const BankBuy: React.FC = () => {
  const { t } = useTranslation("bank");
  const showMenu = useSetAtom(showMenuAtom);
  const activeWallet = useTonWallet();

  const { data: tonAsset, isLoading: isTonAssetLoading } = useAssetDetails(NATIVE_TON_ADDRESS);
  const { data: bnkAsset, isLoading: isBnkAssetLoading } = useAssetDetails(BNK_JETTON_ADDRESS);
  const tonBalanceInNano = useAssetBalance({ assetAddress: NATIVE_TON_ADDRESS, walletAddress: activeWallet?.address });
  const { formatFromNano, formatTokenValue, formatToNano } = useFormatter();

  const { buy, PincodeModalComponent } = useBankContracts(activeWallet?.address);

  const [sendAmount, setSendAmount] = useQueryState("sendAmount", {
    defaultValue: "0",
    throttleMs: 340,
  });

  const [receiveAmount, setReceiveAmount] = useQueryState("receiveAmount", {
    defaultValue: "0",
    throttleMs: 340,
  });

  const tonBalance = useMemo(
    () => Number(formatFromNano(tonBalanceInNano, tonAsset?.asset.decimals)),
    [tonBalanceInNano, tonAsset?.asset.decimals, formatFromNano],
  );

  const amountInUsd = useMemo(() => {
    const assetPrice = tonAsset?.asset.dex_price_usd || tonAsset?.asset.third_party_price_usd;

    if (!assetPrice) return null;
    if (Number.isNaN(Number(sendAmount))) return null;
    if (Number.isNaN(Number(assetPrice))) return null;

    return formatTokenValue(Number(sendAmount) * Number(assetPrice));
  }, [sendAmount, tonAsset?.asset.dex_price_usd, tonAsset?.asset.third_party_price_usd, formatTokenValue]);

  const formattedContractFee = useMemo(() => formatTokenValue(CONTRACT_FEE), [formatTokenValue]);
  const formattedBlockchainFee = useMemo(() => formatTokenValue(BLOCKCHAIN_FEE), [formatTokenValue]);

  const formattedContractFee = useMemo(() => formatCurrency(CONTRACT_FEE), [formatCurrency]);
  const formattedBlockchainFee = useMemo(() => formatCurrency(BLOCKCHAIN_FEE), [formatCurrency]);

  const formattedTotalAmount = useMemo(() => {
    if (Number.isNaN(Number(sendAmount))) return "0";
    return formatTokenValue(Number(sendAmount) + CONTRACT_FEE + BLOCKCHAIN_FEE);
  }, [sendAmount, formatTokenValue]);

  const isEnoughBalance = useMemo(
    () => tonBalance >= Number(sendAmount) + CONTRACT_FEE + BLOCKCHAIN_FEE,
    [tonBalance, sendAmount],
  );

  const bnkAmountIsValid = useMemo(
    () => Number(receiveAmount) <= 3000000 && Number(receiveAmount) > 0,
    [receiveAmount],
  );

  const handleChangeReceiveAmount = (value: string) => {
    setReceiveAmount(value);
    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) return;
    if (numericValue > 3000000) return;

    const calulatedSendAmount = numericValue * 1.5;
    const formattedSendAmount =
      calulatedSendAmount % 1 === 0 ? calulatedSendAmount.toString() : calulatedSendAmount.toFixed(1);

    setSendAmount(formattedSendAmount);
  };

  const handleChangeSendAmount = (value: string) => {
    setSendAmount(value);

    const numericValue = Number(value);
    if (Number.isNaN(numericValue) || value === "") return;

    const calulatedReceiveAmount = numericValue / 1.5;
    if (calulatedReceiveAmount > 3000000) return;

    const formattedReceiveAmount =
      calulatedReceiveAmount % 1 === 0
        ? calulatedReceiveAmount.toString()
        : Math.trunc(calulatedReceiveAmount).toString();

    setReceiveAmount(formattedReceiveAmount);
  };

  const handleSendAmountBlur = () => {
    const numericValue = Number(receiveAmount);
    if (numericValue > 0) {
      const calulatedSendAmount = numericValue * 1.5;
      const formattedSendAmount =
        calulatedSendAmount % 1 === 0 ? calulatedSendAmount.toString() : calulatedSendAmount.toFixed(1);

      setSendAmount(formattedSendAmount);
    }
  };

  const handleBuy = () => {
    handleSendAmountBlur();
    buy(formatToNano(Number(sendAmount), tonAsset?.asset.decimals));
  };

  const handleDisclaimerClick = () => {
    if (openLink.isAvailable()) {
      openLink("https://telegram.org/tos/mini-apps");
      return;
    }

    window.open("https://telegram.org/tos/mini-apps", "_blank");
  };

  useEffect(() => {
    showMenu(false);

    return () => {
      showMenu(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ShowMainButton
      disabled={!isEnoughBalance || !bnkAmountIsValid}
      loading={isTonAssetLoading || isBnkAssetLoading}
      title={t("UI.BUY")}
      onClick={handleBuy}
    >
      <Buy
        blockchainFee={formattedBlockchainFee}
        contactFee={formattedContractFee}
        formattedTotalAmount={formattedTotalAmount}
        receiveAssetIcon={<img alt="TON" className="h-6 w-6 rounded-full" src={bnkAsset?.asset.image_url} />}
        receiveAssetIsLoading={isBnkAssetLoading}
        receiveInput={
          <TokenAmountInput
            className={cn(
              "text text-text placeholder:text-text-secondary flex-grow bg-transparent text-[30px] font-medium outline-none",
              {
                "text-negative caret-text": !bnkAmountIsValid,
              },
            )}
            decimals={bnkAsset?.asset.decimals}
            disableStyle
            value={receiveAmount}
            onChange={handleChangeReceiveAmount}
          />
        }
        //
        sendAmount={sendAmount}
        sendAssetBalance={formatTokenValue(tonBalance)}
        sendAssetIcon={<img alt="TON" className="h-6 w-6 rounded-full" src={tonAsset?.asset.image_url} />}
        sendAssetIsLoading={isTonAssetLoading}
        sendAssetPrice={`$${amountInUsd || 0}`}
        sendInput={
          <TokenAmountInput
            className={cn(
              "text text-text placeholder:text-text-secondary flex-grow bg-transparent text-[30px] font-medium outline-none",
              {
                "text-negative caret-text": !isEnoughBalance,
              },
            )}
            decimals={tonAsset?.asset.decimals}
            disableStyle
            value={sendAmount}
            onBlur={handleSendAmountBlur}
            onChange={handleChangeSendAmount}
          />
        }
        onClearClick={() => {
          handleChangeSendAmount("0");
        }}
        onDisclaimerClick={handleDisclaimerClick}
        onHalfClick={() => {
          if (!tonBalance) return;
          handleChangeSendAmount((tonBalance / 2).toFixed(9));
        }}
        onMaxClick={() => {
          if (!tonBalance) return;
          handleChangeSendAmount((tonBalance - CONTRACT_FEE - BLOCKCHAIN_FEE).toFixed(9));
        }}
      />
      {PincodeModalComponent}
    </ShowMainButton>
  );
};
