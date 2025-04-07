import { useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";
import { openTelegramLink, useLaunchParams } from "@telegram-apps/sdk-react";
import { useSetAtom } from "jotai";

import { useTonWallet } from "@arc/sdk";
import { useAddCommentQuery } from "@arc/shared/api/catalog/useAddCommentQuery";
import { useApp } from "@arc/shared/api/catalog/useApp";
import { useCheckPaymentOrder } from "@arc/shared/api/catalog/useCheckPaymentOrder";
import { useCheckTgLinkQuery } from "@arc/shared/api/catalog/useCheckTgLinkQuery";
import { useCreatePaymentOrder } from "@arc/shared/api/catalog/useCreatePaymentOrder";
import { NewCommentPage } from "@arc/ui/features/catalog/new-comment-page";

import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { useCommentHandlers } from "@/utils/hooks/useCommentHandlers";

export const NewComment: React.FC = () => {
  const { id } = useParams();
  const lp = useLaunchParams();
  const navigate = useNavigate();
  const showMenu = useSetAtom(showMenuAtom);
  const activeWallet = useTonWallet();

  const queryClient = useQueryClient();
  const { mutate: addComment } = useAddCommentQuery(id);
  const { mutateAsync: checkTgLink } = useCheckTgLinkQuery(id);
  const { mutateAsync: createPaymentOrder, data: paymentOrderData } = useCreatePaymentOrder();
  const { data, isLoading, isError } = useApp(id, lp.initData?.user?.id);

  const { data: paymentStatus, refetch: refetchPaymentStatus } = useCheckPaymentOrder({
    enabled: !!paymentOrderData?.uuid,
    orderId: paymentOrderData?.uuid,
  });

  const isPaymentProcessing = paymentStatus?.status === "created";

  const [
    { title, comment, isCommentFocused, textareaHeight },
    {
      handleClearComment,
      handleTitleChange,
      handleCommentChange,
      handleCommentFocus,
      handleTextareaHeightChange,
      hasExternalLink,
    },
  ] = useCommentHandlers();

  const validateCommentInput = useCallback(
    (tgName: string) => {
      if (!tgName) {
        toast.error("Could not get Telegram username");
        return;
      }
      if (!title.trim() || !comment.trim()) {
        toast.error("Please enter both a header and a comment.");
        return;
      }
      if (!activeWallet) {
        toast.error("Please, create your wallet first");
        return;
      }
      return true;
    },
    [title, comment, activeWallet]
  );

  const handlePaymentFlow = useCallback(
    async (tgId: number) => {
      await createPaymentOrder({
        tg_id: tgId,
        price: 0.1,
        currency: "TON",
      });

      if (paymentOrderData?.paymentUrl) {
        // window.open(paymentOrderData.paymentUrl, "_blank");
        openTelegramLink(paymentOrderData.paymentUrl);
        await refetchPaymentStatus();
      } else {
        toast.error("Failed to create payment order");
      }
    },
    [createPaymentOrder, refetchPaymentStatus, paymentOrderData]
  );

  const submitComment = useCallback(
    (commentTitle: string, text: string, tgName: string, tgId: number) => {
      addComment({
        title: commentTitle,
        text,
        tgName,
        tgId,
      });

      queryClient.invalidateQueries({
        queryKey: ["catalog/app", id, lp.initData?.user?.id],
      });

      navigate(`/catalog/${id}`, { replace: true });
    },
    [addComment, queryClient, navigate, id, lp.initData?.user?.id]
  );

  const handleAddComment = useCallback(
    async (commentTitle: string, text: string, tgName: string, tgId: number) => {
      if (!validateCommentInput(tgName)) {
        return;
      }

      try {
        const checkResult = await checkTgLink({ link: text });

        if (checkResult.needToPay) {
          toast.success("External link requires payment");
          await handlePaymentFlow(tgId);
          return;
        }

        submitComment(commentTitle, text, tgName, tgId);
      } catch (error) {
        console.error(error);
        toast.error("Failed to process your comment");
      }
    },
    [validateCommentInput, checkTgLink, handlePaymentFlow, submitComment]
  );

  useEffect(() => {
    if (paymentStatus) {
      if (paymentStatus.status === "received" || paymentStatus.status === "captured") {
        toast.success("Payment completed successfully");

        addComment({
          title,
          text: comment,
          tgName: lp.initData?.user?.username || "",
          tgId: lp.initData?.user?.id || 0,
        });

        queryClient.invalidateQueries({
          queryKey: ["catalog/app", id, lp.initData?.user?.id],
        });
        navigate(`/catalog/${id}`, { replace: true });
      } else if (paymentStatus.status === "created") {
        const checkAgain = async () => {
          await refetchPaymentStatus();
        };

        setTimeout(checkAgain, 2000);
      } else if (paymentStatus.status === "failed" || paymentStatus.status === "canceled") {
        toast.error(`Failed while processing payment`);
      }
    }
  }, [
    paymentStatus,
    refetchPaymentStatus,
    addComment,
    title,
    comment,
    lp.initData?.user,
    queryClient,
    id,
    navigate,
  ]);

  useEffect(() => {
    showMenu(false);
    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  return (
    <ShowMainButton
      secondary={hasExternalLink() ? { title: "Remove External Links", onClick: handleClearComment } : undefined}
      title="Submit"
      onClick={() => handleAddComment(title, comment, lp.initData?.user?.username || "", lp.initData?.user?.id || 0)}
    >
      <NewCommentPage
        appIcon={data?.icon}
        appPartner={data?.isPartner}
        appSubtitle={data?.subtitle}
        appTitle={data?.title}
        comment={comment}
        hasExternalLink={hasExternalLink()}
        isCommentFocused={isCommentFocused}
        isError={isError}
        isLoading={isLoading || isPaymentProcessing}
        textareaHeight={textareaHeight}
        title={title}
        onCommentChange={handleCommentChange}
        onCommentFocus={handleCommentFocus}
        onTextareaHeightChange={handleTextareaHeightChange}
        onTitleChange={handleTitleChange}
      />
    </ShowMainButton>
  );
};
