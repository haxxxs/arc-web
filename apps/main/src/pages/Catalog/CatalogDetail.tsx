/* eslint-disable react/jsx-sort-props */

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

import { openTelegramLink } from "@telegram-apps/sdk-react";
import { Address } from "@ton/core";
import { useSetAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useSendTransaction, useTonWallet } from "@arc/sdk";
import { useAllCommentsQuery } from "@arc/shared/api/catalog/useAllCommentsQuery";
import { useApp } from "@arc/shared/api/catalog/useApp";
import { type VoteTransactionResponse } from "@arc/shared/api/catalog/useVoteTransactionMutation";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { DetailPage } from "@arc/ui/features/catalog/detail-page";

import { catalogCommentStateAtom } from "@/atoms/catalog";
import { showMenuAtom } from "@/atoms/ui";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { ScrollToTopOnMount } from "@/components/ScrollToTopOnMount";
import { VoteModal } from "@/components/VoteModal/VoteModal";
import { CatalogRoute } from "@/constants/routes";
import { usePlatformFeature } from "@/hooks/platform";
import { catalogCommentStateAtom } from "@/atoms/catalog";

export const CatalogDetail: React.FC = () => {
  const { t } = useTranslation("catalog");
  const { id, slug } = useParams();
  const navigate = useNavigate();
  const { formatRelativeTime } = useFormatter();
  const lp = usePlatformFeature();

  const showMenu = useSetAtom(showMenuAtom);
  const setCommentState = useSetAtom(catalogCommentStateAtom);

  const platformData = lp.usePlatformData();
  const telegramData = lp.useTelegramData();

  const isTma = platformData.platform === "tma";
  const telegramUserId = telegramData.initData?.user?.id;
  const telegramUsername = telegramData.initData?.user?.username;
  const telegramUserPhoto = telegramData.initData?.user?.photoUrl;

  const { data, isLoading, isError } = useApp(
    id || slug,
    telegramUserId
  );
  const appId = data?.id || id;
  const { data: commentData, refetch: refetchComments } = useAllCommentsQuery({
    appId,
    page: 1,
    size: 20,
  });

  const myComment = commentData?.comments?.find(
    (comment) => comment.tgName === telegramUsername,
  );
  const mostRecentComment = commentData?.comments?.[0];
  const displayComment = myComment || mostRecentComment;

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

  useEffect(() => {
    if (data) {
      setCommentState({
        commentAlreadyLeaved: data?.commentAlreadyLeaved,
      });
    }
    refetchComments();
  }, [data, setCommentState, refetchComments]);

  useEffect(() => {
    refetchComments();

    const intervalId = setInterval(() => {
      if (myComment && !myComment.isVisible) {
        refetchComments();
      }
    }, 10000);

    return () => clearInterval(intervalId);
  }, [refetchComments, myComment]);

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

  const onCopyLink = () => {
    if (!data) return;
    try {
      const telegramLink = `https://t.me/architec_ton_bot/wallet?startapp=app=${data.id}`;
      const textarea = document.createElement("textarea");
      textarea.value = telegramLink;
      textarea.style.position = "fixed";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);

      if (success) {
        toast.success(t("UI.SUCCESSFULLY_COPIED"));
      } else {
        toast.error(t("UI.FAILED_TO_COPY"));
      }
    } catch (err) {
      toast.error(t("UI.FAILED_TO_COPY"));
    }
  };

  const handleSeeAllCommentsClick = useCallback(() => {
    navigate(`/catalog/${appId}/comments`);
  }, [appId, navigate]);

  const handleNewCommentClick = useCallback(() => {
    if (!appId) return;
    if (data?.commentAlreadyLeaved && !myComment?.details) {
      toast.error("You have already left a comment"); // TODO: i18n
    } else {
      const newCommentPath = CatalogRoute.newComment.replace(":id", appId);
      navigate(newCommentPath);
    }
  }, [appId, navigate, data, myComment]);

  const handleEditCommentClick = useCallback(() => {
    if (!appId || !myComment) return;

    setCommentState((prev) => ({
      ...prev,
      editComment: {
        title: myComment.title,
        text: myComment.text,
      },
    }));

    const newCommentPath = CatalogRoute.newComment.replace(":id", appId);
    navigate(newCommentPath);
  }, [appId, navigate, myComment, setCommentState]);

  return (
    <>
      <ScrollToTopOnMount />

      <DetailPage
        comment={displayComment}
        commentImage={
          <img
            alt={displayComment?.tgName || telegramUsername}
            className="h-8 w-8 rounded-full"
            src={
              displayComment?.tgName === telegramUsername
                ? telegramUserPhoto
                : undefined
            }
          />
        }
        data={data}
        isError={isError}
        isLoading={isLoading}
        onCopyLink={onCopyLink}
        onDisabledRatingCategoryClick={onDisabledRatingCategoryClick}
        onNewCommentClick={handleNewCommentClick}
        onEditCommentClick={handleEditCommentClick}
        onResourceClick={appOpeningHandler}
        onVoteClick={onVoteClick}
        onSeeAllCommentsClick={handleSeeAllCommentsClick}
        formatRelativeTime={formatRelativeTime}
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
