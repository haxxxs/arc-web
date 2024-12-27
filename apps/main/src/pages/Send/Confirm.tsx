import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { Address } from "@ton/core";
import { useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { trimAddress, useNetwork, useSendTransaction, useTonWallet } from "@arc/sdk";
import { ArrowCircleUp2Icon } from "@arc/ui/icons/arrow-circle-up-2";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { useTransferBuilder } from "@/api/node/useTransferBuilder";
import { useAssetDetails } from "@/api/stonFi/useAssetDetails";
import { addRecentAddress, recentAddressesAtom } from "@/atoms/recentAddresses";
import { ShowMainButton } from "@/components/MainButton";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { useFormatter } from "@/utils/hooks/useFormatter";
import { isNativeAddress } from "@/utils/isNativeAddress";

const comment = false;

export const Confirm = ({
  assetAddress,
  toAddress,
  amount,
}: {
  assetAddress: string;
  toAddress: string;
  amount: string;
}) => {
  const { t } = useTranslation("wallet");
  const navigate = useNavigate();

  const { promptPincode, PincodeModalComponent } = usePincodeModal();
  const activeWallet = useTonWallet();
  const { formatTokenValue } = useFormatter();

  const { data: asset, isFetching: isFetchingAsset } = useAssetDetails(assetAddress);

  const { transfer, isFetching } = useTransferBuilder({
    toAddress,
    fromAsset: assetAddress,
    amount,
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
          lastTokenSymbol: asset?.asset?.symbol || "TON",
          lastTokenImage: asset?.asset?.image_url,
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

  const averageFee = isNativeAddress(assetAddress) ? 0.0055 : 0.037;

  const currency = isFetchingAsset ? (
    <div className="bg-separator h-4 w-12 animate-pulse rounded-2xl" />
  ) : (
    <div className="flex items-center gap-2">
      <span>{asset?.asset?.symbol}</span>
      <img alt={asset?.asset?.symbol} className="h-4 w-4 rounded-full" src={asset?.asset?.image_url} />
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
          <ListItem leftTopText={t("CHECKOUT.CURRENCY")} rightTopText={currency} withSeparator />
          {!Number.isNaN(Number(amount)) && (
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
