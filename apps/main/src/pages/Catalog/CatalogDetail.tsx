import { useCallback, useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import { useParams } from "react-router-dom";
import { useUtils, useLaunchParams } from "@telegram-apps/sdk-react";
import { Address } from "@ton/core";
import { useAtomValue, useSetAtom } from "jotai";

import { useSendTransaction, useTonWallet } from "@arc/sdk";
import { DetailPage } from "@arc/ui/features/catalog/detail-page";
import { type NewCommentPageHandle, NewCommentPageRef } from "@arc/ui/features/catalog/new-comment-page";

import { useAddComment } from "@/api/catalog/useAddComment";
import { useApp } from "@/api/catalog/useApp";
import { type VoteTransactionResponse } from "@/api/catalog/useVoteTransactionMutation";
import { useTakeParticipationMutation } from "@/api/tournaments/useTakeParticipationMutation";
import { isTmaEnvironmentAtom, showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { ScrollToTopOnMount } from "@/components/ScrollToTopOnMount";
import { VoteModal } from "@/components/VoteModal/VoteModal";

export const CatalogDetail: React.FC = () => {
  const { id } = useParams();
  const { mutate: addComment } = useAddComment(id);
  const lp = useLaunchParams();

  const isTma = useAtomValue(isTmaEnvironmentAtom);
  const utils = useUtils();
  const showMenu = useSetAtom(showMenuAtom);

  const { data, isLoading, isError } = useApp(id);

  const [isVoteModalOpen, setIsVoteModalOpen] = useState(false);
  const [isNewCommentOpen, setIsNewCommentOpen] = useState(false);

  const activeWallet = useTonWallet();

  const { promptPincode, PincodeModalComponent } = usePincodeModal();
  const send = useSendTransaction();

  const takeParticipation = useTakeParticipationMutation();

  useEffect(() => {
    if (isVoteModalOpen || isNewCommentOpen) {
      showMenu(false);
    } else {
      showMenu(true);
    }

    return () => {
      showMenu(true);
    };
  }, [showMenu, isVoteModalOpen, isNewCommentOpen]);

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

  const handleNewComment = useCallback(() => {
    setIsNewCommentOpen(true);
  }, []);

  const handleAddComment = useCallback(
    async (title: string, text: string, tgName: string) => {
      try {
        addComment({
          title,
          text,
          tgName,
        });
        
        setIsNewCommentOpen(false);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        if (error.response?.status === 400) {
          toast.error("You have already left a comment for this app");
          return;
        }
        toast.error("Failed to add comment. Please try again.");
      }
    },
    [addComment],
  );

  const newCommentRef = useRef<NewCommentPageHandle>(null);

  const handleConfirmComment = useCallback(() => {
    const commentData = newCommentRef.current?.getCommentData();
    if (!commentData?.title.trim() || !commentData?.comment.trim()) {
      toast.error("Please enter both a header and a comment.");
      return;
    }
    handleAddComment(commentData.title, commentData.comment, lp.initData?.user?.username || "");
  }, [handleAddComment, lp.initData]);

  return (
    <>
      <ScrollToTopOnMount />

      <DetailPage
        data={data}
        isError={isError}
        isLoading={isLoading}
        onDisabledRatingCategoryClick={onDisabledRatingCategoryClick}
        onNewCommentClick={handleNewComment}
        onResourceClick={appOpeningHandler}
        onTakeParticipationClick={onTakeParticipationClick}
        onVoteClick={onVoteClick}
      />

      {data && (
        <>
          <VoteModal
            appId={data.id}
            appTitle={data.title}
            isOpen={isVoteModalOpen}
            onClose={() => {
              setIsVoteModalOpen(false);
            }}
            onConfirm={onVoteConfirm}
          />
          {isNewCommentOpen && (
            <ShowMainButton title="Submit" onClick={handleConfirmComment}>
              <NewCommentPageRef
                ref={newCommentRef}
                appIcon={data.icon}
                appPartner={data.isPartner}
                appSubtitle={data.subtitle}
                appTitle={data.title}
                isOpen={isNewCommentOpen}
              />
            </ShowMainButton>
          )}
        </>
      )}
      {PincodeModalComponent}
    </>
  );
};
