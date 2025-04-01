import { useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { Address, fromNano, SendMode } from "@ton/core";
import { useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { trimAddress, useNetwork, useSendTransaction, useTonWallet } from "@arc/sdk";
import { useTransferBuilder } from "@arc/shared/api/node/useTransferBuilder";
import { useAssetDetails } from "@arc/shared/api/stonFi/useAssetDetails";
import { NATIVE_TON_ADDRESS } from "@arc/shared/constants/tokens";
import { useAssetBalance } from "@arc/shared/hooks/useAssetBalance";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { isSameAddress } from "@arc/shared/utils/isSameAddress";
import { ArrowCircleUp2Icon } from "@arc/ui/icons/arrow-circle-up-2";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { addRecentAddress, recentAddressesAtom } from "@/atoms/recentAddresses";
import { ShowMainButton } from "@/components/MainButton";
import { AssetTypes } from "@/components/Market/useAssetsModal";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";

import { useMarketAsset } from "../Market/useMarketAsset";

const comment = false;

export const Confirm = ({
  assetAddress,
  toAddress,
  amount,
  isNFT,
}: {
  assetAddress: string;
  toAddress: string;
  amount: string;
  isNFT?: string;
}) => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();

  const { promptPincode, PincodeModalComponent } = usePincodeModal();
  const activeWallet = useTonWallet();
  const { formatTokenValue, formatCurrency } = useFormatter();

  const { data: assetInfo } = useAssetDetails(isNFT ? "" : assetAddress);
  const { data: tonInfo, isError: isErrorTonInfo } = useAssetDetails(NATIVE_TON_ADDRESS);
  const tonBalance = useAssetBalance({ assetAddress: NATIVE_TON_ADDRESS, walletAddress: activeWallet?.address });

  // TODO: rename, relocate: now its not only for market, its for any asset in our format
  const { data: asset, isLoading: isFetchingAsset } = useMarketAsset({
    type: isNFT ? AssetTypes.NFT : AssetTypes.JETTON,
    address: assetAddress,
  });

  const { transfer, isFetching } = useTransferBuilder({
    toAddress,
    fromAsset: assetAddress,
    amount,
    isNFT: isNFT === "true",
  });

  const send = useSendTransaction();
  const { network } = useNetwork();

  const setRecentAddresses = useSetAtom(recentAddressesAtom);

  const needCarryAllRemainingBalance = useMemo(() => {
    // NOTE: Only for TON
    if (!isSameAddress(assetAddress, NATIVE_TON_ADDRESS)) return false;

    // NOTE: Only for non-zero amount
    if (!asset || !asset.balance || typeof asset.balance === "string") return false;

    // NOTE: Only if amount is equal to full TON balance (user pressed max button on previous screen)
    if (Number(amount) !== asset.balance) return false;

    return true;
  }, [asset, amount, assetAddress]);

  const handleSend = async () => {
    if (!transfer || !activeWallet) {
      toast.error(t("ERRORS.CANT_SEND_TRANSACTION"), {
        id: "error-send-transaction",
      });

      return;
    }

    try {
      const mnemonics = await promptPincode("decode");

      if (mnemonics) {
        const promise = send.mutateAsync(
          {
            publicKey: activeWallet.publicKey,
            mnemonics,
            walletVersion: activeWallet.walletVersion,

            value: BigInt(transfer.value),
            to: Address.parse(transfer.to),
            body: transfer.body,
            mode: needCarryAllRemainingBalance
              ? SendMode.CARRY_ALL_REMAINING_BALANCE + SendMode.PAY_GAS_SEPARATELY
              : transfer.mode,
          },
          {
            onError: (error) => {
              console.error(error);
              toast.error(t("ERRORS.CANT_SEND_TRANSACTION"), { id: "error-send-transaction" });
            },
          },
        );

        const newRecentAddress = {
          address: toAddress,
          lastTxDate: Date.now(),
          lastTokenAmount: amount,
          lastTokenSymbol: isNFT ? "NFT" : asset.title || "TON",
          lastTokenImage: asset.image,
          lastNetwork: network,
        };
        setRecentAddresses((previousAddresses) => addRecentAddress(previousAddresses, newRecentAddress));

        toast.promise(promise, {
          loading: t("TRANSACTION.LOADING"),
          success: t("TRANSACTION.SUCCESS"),
          error: t("TRANSACTION.ERROR"),
        });

        navigate(`/`);
        return;
      }

      console.error("No mnemonics provided");
    } catch (error) {
      console.error(error);
      toast.error(t("ERRORS.CANT_SEND_TRANSACTION"), { id: "error-send-transaction" });
    }
  };

  const generationFailed = !activeWallet || (!transfer && !isFetching);

  const averageFee = useMemo(() => {
    if (isSameAddress(assetAddress, NATIVE_TON_ADDRESS)) {
      return 0.01;
    } else if (isNFT) {
      return 0.07;
    } else {
      return 0.05;
    }
  }, [assetAddress, isNFT]);

  const averageFeeInUSD = useMemo(() => {
    if (isErrorTonInfo || !tonInfo?.asset || !tonInfo.asset.dex_price_usd) {
      return 0;
    }

    const numericTonPrice = Number(tonInfo.asset.dex_price_usd);

    return averageFee * numericTonPrice;
  }, [averageFee, isErrorTonInfo, tonInfo]);

  const amountInUSD = useMemo(() => {
    if (!assetInfo?.asset || !assetInfo.asset.dex_price_usd) {
      return 0;
    }

    return Number(amount) * Number(assetInfo.asset.dex_price_usd);
  }, [amount, assetInfo]);

  const isEnoughTonBalance = useMemo(() => {
    if (needCarryAllRemainingBalance) return true;
    if (!tonBalance) return false;

    const numericTonBalance = fromNano(tonBalance);

    if (isSameAddress(assetAddress, NATIVE_TON_ADDRESS)) {
      return averageFee <= Number(numericTonBalance) - Number(amount);
    }

    return averageFee <= Number(numericTonBalance);
  }, [averageFee, tonBalance, needCarryAllRemainingBalance, assetAddress, amount]);

  const currency = isFetchingAsset ? (
    <div className="bg-separator h-4 w-12 animate-pulse rounded-2xl" />
  ) : (
    <div className="flex items-center gap-2">
      <span>{asset.description}</span>
      <img alt={asset.title} className="h-4 w-4 rounded-full" src={asset.image} />
    </div>
  );

  const comission = (
    <div className="flex flex-row items-baseline gap-1">
      <div className="">~ {averageFee} TON</div>

      {averageFeeInUSD && <div className="text-text-secondary">($ {formatCurrency(averageFeeInUSD)})</div>}
    </div>
  );

  const amountNode = useMemo(() => {
    if (Number.isNaN(Number(amount)) || Number.isNaN(Number(amountInUSD))) {
      return formatTokenValue(Number(amount));
    }

    return (
      <div className="flex flex-row items-baseline gap-1">
        <div className="">{formatTokenValue(Number(amount))}</div>

        {amountInUSD && <div className="text-text-secondary">($ {formatCurrency(amountInUSD)})</div>}
      </div>
    );
  }, [amount, amountInUSD, formatTokenValue, formatCurrency]);

  return (
    <ShowMainButton hidden={generationFailed} loading={isFetching} title={t("UI.CONFIRM")} onClick={handleSend}>
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2">
          <ArrowCircleUp2Icon className="bg-accent flex h-8 w-8 items-center justify-center rounded-full stroke-white p-1" />

          <h2 className="text-title-2 text-text font-medium">
            {t("SEND.SEND_TO", { address: trimAddress(toAddress) })}
          </h2>
        </div>

        <div className="bg-separator -mx-4 my-4 h-0.5 w-[calc(100%+2rem)]" />

        <List>
          <ListItem leftTopText={t("CHECKOUT.RECIPIENT")} rightTopText={trimAddress(toAddress)} withSeparator />
          <ListItem leftTopText={isNFT ? "NFT" : t("CHECKOUT.CURRENCY")} rightTopText={currency} withSeparator />
          {!isNFT && !Number.isNaN(Number(amount)) && (
            <ListItem leftTopText={t("CHECKOUT.AMOUNT")} rightTopText={amountNode} withSeparator />
          )}
          <ListItem leftTopText={t("CHECKOUT.COMMISSION")} rightTopText={comission} withSeparator />
          {comment && <ListItem leftTopText={t("CHECKOUT.COMMENT")} rightTopText="In process" withSeparator />}
        </List>

        {generationFailed && (
          <div className="text-negative text-headline p-2">{t("SEND.ERROR_WHEN_CREATE_TRANSACTION_BODY")}</div>
        )}

        {!isEnoughTonBalance && (
          <div className="text-negative text-headline p-2">{t("SEND.NOT_ENOUGH_TON_BALANCE")}</div>
        )}

        {PincodeModalComponent}
      </div>
    </ShowMainButton>
  );
};
