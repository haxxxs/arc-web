/* eslint-disable react/jsx-sort-props */

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

import { useLaunchParams, useUtils } from "@telegram-apps/sdk-react";
import { Address } from "@ton/core";
import { useAtomValue, useSetAtom } from "jotai";

import { useSendTransaction, useTonWallet } from "@arc/sdk";
import { DetailPage } from "@arc/ui/features/catalog/detail-page";

import { useApp } from "@/api/catalog/useApp";
import { type VoteTransactionResponse } from "@/api/catalog/useVoteTransactionMutation";
import { useTakeParticipationMutation } from "@/api/tournaments/useTakeParticipationMutation";
import { catalogCommentStateAtom } from "@/atoms/catalog";
import { isTmaEnvironmentAtom, showMenuAtom } from "@/atoms/ui";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { ScrollToTopOnMount } from "@/components/ScrollToTopOnMount";
import { VoteModal } from "@/components/VoteModal/VoteModal";
import { CatalogRoute } from "@/constants/routes";
import { useAllComments } from "@/api/catalog/useAllComments";
import { formatRelativeTime } from "@/utils/format";

export const CatalogDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const lp = useLaunchParams();

  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();
  const showMenu = useSetAtom(showMenuAtom);
  const setCommentState = useSetAtom(catalogCommentStateAtom);

  const { data, isLoading, isError } = useApp(id, lp.initData?.user?.id);
  const { data: commentData, refetch: refetchComments } = useAllComments({ 
    appId: id,
    page: 1,
    size: 20
  });

  const latestComment = commentData?.comments?.[0] ? [commentData.comments[0]] : undefined;

  const [isVoteModalOpen, setIsVoteModalOpen] = useState(false);

  const activeWallet = useTonWallet();

  const { promptPincode, PincodeModalComponent } = usePincodeModal();
  const send = useSendTransaction();

  const takeParticipation = useTakeParticipationMutation();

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
      refetchComments();
    }
  }, [data, setCommentState, refetchComments]);

  const appOpeningHandler = useCallback(
    (url: string, isTelegramHost: boolean = true) => {
      if (isTma && isTelegramHost) {
        utils.openTelegramLink(url);
      } else {
        window.open(url, "_blank");
      }
    },
    [isTma, utils],
  );

  const onDisabledRatingCategoryClick = useCallback(() => {
    toast.error("Custom categories coming soon!", { icon: null });
  }, []);

  const onVoteClick = useCallback(() => {
    if (!activeWallet) {
      toast.error("Please, create your wallet first");
      return;
    }

    setIsVoteModalOpen(true);
  }, [activeWallet]);

  const onTakeParticipationClick = useCallback(async () => {
    if (!id) {
      return;
    }

    if (!activeWallet) {
      toast.error("Please, create your wallet first");
      return;
    }

    const promise = takeParticipation.mutateAsync(id);

    toast.promise(promise, {
      loading: "Taking participation",
      success: "Participation taken successfully",
      error: "Sorry, we couldn't take your participation. Please try again.",
    });
  }, [id, takeParticipation, activeWallet]);

  const onVoteConfirm = useCallback(
    async (tx: VoteTransactionResponse) => {
      if (!activeWallet) {
        toast.error("No wallet connected");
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
            loading: "Sending vote transaction",
            success: "Vote transaction sent successfully",
            error: "We couldn't send the transaction. Please try again.",
          });

          return;
        } else {
          toast.error("You are cancelling the vote transaction");
        }

        console.error("No mnemonics provided");
      } catch (error) {
        console.error(error);
        toast.error("We couldn't send the transaction. Please try again.", { id: "error-send-transaction" });
      }
    },
    [activeWallet, send, promptPincode],
  );

  const handleSeeAllCommentsClick = useCallback(() => {
    navigate(`/catalog/${id}/comments`);
  }, [id, navigate]);

  const handleNewCommentClick = useCallback(() => {
    if (!id) return;
    if (data?.commentAlreadyLeaved) {
      toast.error("You have already left a comment"); // TODO: i18n
    } else {
      const newCommentPath = CatalogRoute.newComment.replace(":id", id);
      navigate(newCommentPath);
    }
  }, [id, navigate, data]);

  return (
    <>
      <ScrollToTopOnMount />

      <DetailPage
        comment={latestComment}
        data={data}
        isError={isError}
        isLoading={isLoading}
        onResourceClick={appOpeningHandler}
        onDisabledRatingCategoryClick={onDisabledRatingCategoryClick}
        onVoteClick={onVoteClick}
        onTakeParticipationClick={onTakeParticipationClick}
        onSeeAllCommentsClick={handleSeeAllCommentsClick}
        onNewCommentClick={handleNewCommentClick}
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
