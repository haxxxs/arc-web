import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useParams } from "react-router-dom";

import { openTelegramLink } from "@telegram-apps/sdk-react";
import { Address } from "@ton/core";
import { useAtomValue, useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useSendTransaction, useTonWallet } from "@arc/sdk";
import { useApp } from "@arc/shared/api/catalog/useApp";
import { type VoteTransactionResponse } from "@arc/shared/api/catalog/useVoteTransactionMutation";
import { DetailPage } from "@arc/ui/features/catalog/detail-page";

import { isTmaEnvironmentAtom, showMenuAtom } from "@/atoms/ui";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { ScrollToTopOnMount } from "@/components/ScrollToTopOnMount";
import { VoteModal } from "@/components/VoteModal/VoteModal";

export const CatalogDetail: React.FC = () => {
  const { t } = useTranslation("catalog");
  const { id } = useParams();

  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const showMenu = useSetAtom(showMenuAtom);

  const { data, isLoading, isError } = useApp(id);

  const [isVoteModalOpen, setIsVoteModalOpen] = useState(false);

  const activeWallet = useTonWallet();

  const { promptPincode, PincodeModalComponent } = usePincodeModal();
  const send = useSendTransaction();

  useEffect(() => {
    if (isVoteModalOpen) {
      showMenu(false);
    } else {
      showMenu(true);
    }

    return () => {
      showMenu(true);
    };
  }, [showMenu, isVoteModalOpen]);

  const appOpeningHandler = useCallback(
    (url: string, isTelegramHost: boolean = true) => {
      if (isTma && isTelegramHost) {
        openTelegramLink(url);
      } else {
        window.open(url, "_blank");
      }
    },
    [isTma],
  );

  const onDisabledRatingCategoryClick = useCallback(() => {
    toast.error(t("ERRORS.COMING_SOON"), { icon: null });
  }, [t]);

  const onVoteClick = useCallback(() => {
    if (!activeWallet) {
      toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
      return;
    }

    setIsVoteModalOpen(true);
  }, [activeWallet, t]);

  const onVoteConfirm = useCallback(
    async (tx: VoteTransactionResponse) => {
      if (!activeWallet) {
        toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
        return;
      }

      try {
        setIsVoteModalOpen(false);
        const mnemonics = await promptPincode("decode");

        if (mnemonics) {
          const promise = send.mutateAsync({
            publicKey: activeWallet.publicKey,
            mnemonics,
            walletVersion: activeWallet.walletVersion,

            value: BigInt(tx.value),
            to: Address.parse(tx.to),
            body: tx.body,
            mode: tx.mode,
          });

          toast.promise(promise, {
            loading: t("TRANSACTION.LOADING"),
            success: t("TRANSACTION.SUCCESS"),
            error: t("TRANSACTION.ERROR"),
          });

          return;
        } else {
          toast.error(t("TRANSACTION.CANCEL"));
        }

        console.error("No mnemonics provided");
      } catch (error) {
        console.error(error);
        toast.error(t("ERRORS.CANT_SEND_TRANSACTION"), { id: "error-send-transaction" });
      }
    },
    [activeWallet, send, promptPincode, t],
  );

  const onCopyLink = useCallback(() => {
    if (!data) return;

    const telegramLink = `https://t.me/architec_ton_bot/wallet?startapp=app=${data.id}`;

    const promise = navigator.clipboard.writeText(telegramLink);
    toast.promise(promise, {
      loading: t("UI.COPYING"),
      success: t("UI.SUCCESSFULLY_COPIED"),
      error: t("UI.FAILED_TO_COPY"),
    });
  }, [data]);

  return (
    <>
      <ScrollToTopOnMount />

      <DetailPage
        data={data}
        isError={isError}
        isLoading={isLoading}
        onCopyLink={onCopyLink}
        onDisabledRatingCategoryClick={onDisabledRatingCategoryClick}
        onResourceClick={appOpeningHandler}
        onVoteClick={onVoteClick}
      />

      {data && (
        <VoteModal
          appId={data.id}
          appTitle={data.title}
          isOpen={isVoteModalOpen}
          onClose={() => {
            setIsVoteModalOpen(false);
          }}
          onConfirm={onVoteConfirm}
        />
      )}

      {PincodeModalComponent}
    </>
  );
};
