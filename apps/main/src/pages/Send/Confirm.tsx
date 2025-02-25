import { useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { trimAddress, useNetwork, useSendTransaction, useTonWallet } from "@arc/sdk";
import { useTransferBuilder } from "@arc/shared/api/node/useTransferBuilder";
import { NATIVE_TON_ADDRESS } from "@arc/shared/constants/tokens";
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
  const { formatTokenValue } = useFormatter();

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
            mode: transfer.mode,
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
      return 0.0055;
    } else if (isNFT) {
      return 0.06;
    } else {
      return 0.037;
    }
  }, [assetAddress, isNFT]);

  const currency = isFetchingAsset ? (
    <div className="bg-separator h-4 w-12 animate-pulse rounded-2xl" />
  ) : (
    <div className="flex items-center gap-2">
      <span>{asset.description}</span>
      <img alt={asset.title} className="h-4 w-4 rounded-full" src={asset.image} />
    </div>
  );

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
            <ListItem
              leftTopText={t("CHECKOUT.AMOUNT")}
              rightTopText={formatTokenValue(Number(amount))}
              withSeparator
            />
          )}
          <ListItem leftTopText={t("CHECKOUT.COMMISSION")} rightTopText={`~ ${averageFee} TON`} withSeparator />
          {comment && <ListItem leftTopText={t("CHECKOUT.COMMENT")} rightTopText="In process" withSeparator />}
        </List>

        {generationFailed && (
          <div className="text-negative text-headline p-2">{t("SEND.ERROR_WHEN_CREATE_TRANSACTION_BODY")}</div>
        )}

        {PincodeModalComponent}
      </div>
    </ShowMainButton>
  );
};
