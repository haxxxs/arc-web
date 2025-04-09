import { useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

import { useQueryClient } from "@tanstack/react-query";
import { openTelegramLink, useLaunchParams } from "@telegram-apps/sdk-react";
import { useAtomValue, useSetAtom } from "jotai";

import { useTonWallet } from "@arc/sdk";
import { useAddCommentQuery } from "@arc/shared/api/catalog/useAddCommentQuery";
import { useApp } from "@arc/shared/api/catalog/useApp";
import { useCheckTgLinkQuery } from "@arc/shared/api/catalog/useCheckTgLinkQuery";
import { useCreatePaymentOrderQuery } from "@arc/shared/api/catalog/useCreatePaymentOrderQuery";
import { useGetPaymentStatusQuery } from "@arc/shared/api/catalog/useGetPaymentStatusQuery";
import { useUpdateComment } from "@arc/shared/api/catalog/useUpdateComment";
import { NewCommentPage } from "@arc/ui/features/catalog/new-comment-page";

import { catalogCommentStateAtom } from "@/atoms/catalog";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";
import { useCommentHandlers } from "@/utils/hooks/useCommentHandlers";
import { useTranslation } from "@arc/i18n";

export const NewComment: React.FC = () => {
  const { id } = useParams();
  const { t } = useTranslation("catalog");
  const lp = useLaunchParams();
  const navigate = useNavigate();
  const showMenu = useSetAtom(showMenuAtom);
  const activeWallet = useTonWallet();
  const commentState = useAtomValue(catalogCommentStateAtom);

  const { editComment } = commentState;
  const isEditMode = !!editComment;

  const initialValues = editComment ? {
    title: editComment.title,
    comment: editComment.text
  } : undefined;

  const queryClient = useQueryClient();
  const { mutate: addComment } = useAddCommentQuery(id);
  const { mutate: updateComment } = useUpdateComment({
    appId: id,
    tgId: lp.initData?.user?.id,
  });

  const { mutateAsync: checkTgLink } = useCheckTgLinkQuery();
  const { mutateAsync: createPaymentOrder, data: paymentOrderData } = useCreatePaymentOrderQuery();
  const { data, isLoading, isError } = useApp(id, lp.initData?.user?.id);

  const { data: paymentStatus, refetch: refetchPaymentStatus } = useGetPaymentStatusQuery({
    uuid: paymentOrderData?.uuid,
  });

  const isPaymentProcessing = paymentStatus?.status === "created";
  const isPaymentCompleted = ["received", "captured"].includes(paymentStatus?.status || "");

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
  ] = useCommentHandlers(initialValues);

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
      try {
        const result = await createPaymentOrder({
          tg_id: tgId,
          price: 0.1,
          currency: "TON",
        });

        if (result?.paymentUrl) {
          // window.open(result.paymentUrl, "_blank");
          openTelegramLink(result.paymentUrl);
          setTimeout(() => {
            refetchPaymentStatus();
          }, 1000);
        }
      } catch (error) {
        console.error("Payment order creation failed:", error);
        toast.error("Failed to create payment order");
      }
    },
    [createPaymentOrder, refetchPaymentStatus]
  );

  const submitComment = useCallback(
    async (commentTitle: string, text: string, tgName: string, tgId: number) => {
      if (isEditMode) {
        try {
          updateComment({
            title: commentTitle,
            text
          });

          queryClient.invalidateQueries({
            queryKey: ["catalog/app", id, lp.initData?.user?.id],
          });

          queryClient.invalidateQueries({
            queryKey: ["catalog/comments", id],
          });

          setTimeout(() => {
            navigate(`/catalog/${id}`, { replace: true });
            toast.success("Comment updated successfully");
          }, 500);
        } catch (error) {
          console.error(error);
          toast.error("Failed to update your comment");
        }
      } else {
        try {
          addComment({
            title: commentTitle,
            text,
            tgName,
            tgId,
          });

          queryClient.invalidateQueries({
            queryKey: ["catalog/app", id, lp.initData?.user?.id],
          });

          queryClient.invalidateQueries({
            queryKey: ["catalog/comments", id],
          });

          setTimeout(() => {
            navigate(`/catalog/${id}`, { replace: true });
            toast.success("Comment added successfully");
          }, 500);
        } catch (error) {
          console.error(error);
          toast.error("Failed to add your comment");
        }
      }
    },
    [addComment, updateComment, queryClient, navigate, id, lp.initData?.user?.id, isEditMode]
  );

  const handleAddOrUpdateComment = useCallback(
    async (commentTitle: string, text: string, tgName: string, tgId: number) => {
      if (!validateCommentInput(tgName)) {
        return;
      }

      try {
        if (isEditMode) {
          submitComment(commentTitle, text, tgName, tgId);
          return;
        }

        const checkResult = await checkTgLink({ title: commentTitle, text });

        if (checkResult.needToPay) {
          toast.success(t("COMMENTS.EXTERNAL_LINK_REQUIRES_PAYMENT"));
          await handlePaymentFlow(tgId);
          return;
        }

        submitComment(commentTitle, text, tgName, tgId);
      } catch (error) {
        console.error(error);
        toast.error("Failed to process your comment");
      }
    },
    [validateCommentInput, checkTgLink, handlePaymentFlow, submitComment, isEditMode]
  );

  useEffect(() => {
    showMenu(false);
    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  useEffect(() => {
    if (isPaymentCompleted && comment && title) {
      toast.success("Payment successful");
      submitComment(
        title,
        comment,
        lp.initData?.user?.username || "",
        lp.initData?.user?.id || 0
      );
    }
  }, [isPaymentCompleted, comment, title, lp.initData?.user?.username, lp.initData?.user?.id, submitComment]);

  return (
    <ShowMainButton
      disabled={isPaymentProcessing}
      loading={isPaymentProcessing}
      secondary={hasExternalLink() ? { title: t("COMMENTS.REMOVE_EXTERNAL_LINKS"), onClick: handleClearComment, disabled: isPaymentProcessing } : undefined}
      title={isEditMode ? t("COMMENTS.UPDATE_COMMENT") : t("COMMENTS.SUBMIT")}
      onClick={() => handleAddOrUpdateComment(title, comment, lp.initData?.user?.username || "", lp.initData?.user?.id || 0)}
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
        isLoading={isLoading}
        pageTitle={isEditMode ? t("COMMENTS.EDIT_COMMENT") : t("COMMENTS.NEW_COMMENT")}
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
