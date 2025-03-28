import { useCallback, useEffect, useState } from "react";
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
  const { mutateAsync: createPaymentOrder } = useCreatePaymentOrder();
  const { data, isLoading, isError } = useApp(id, lp.initData?.user?.id);

  const [paymentOrderId, setPaymentOrderId] = useState<string | null>(null);
  const [isPaymentProcessing, setIsPaymentProcessing] = useState(false);

  const { data: paymentStatus, refetch: refetchPaymentStatus } = useCheckPaymentOrder({
    enabled: !!paymentOrderId,
    orderId: paymentOrderId || undefined,
  });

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

  const handleAddComment = useCallback(
    async (commentTitle: string, text: string, tgName: string, tgId: number) => {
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

      try {
        const checkResult = await checkTgLink({ link: text });

        if (checkResult.needToPay) {
          toast.success("External link requires payment");

          const paymentResult = await createPaymentOrder({
            tg_id: tgId,
            price: 0.1,
            currency: "TON",
          });

          setPaymentOrderId(paymentResult.uuid);
          setIsPaymentProcessing(true);

          openTelegramLink(paymentResult.paymentUrl);
          // window.open(paymentResult.paymentUrl, "_blank");

          await refetchPaymentStatus();

          return;
        }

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
      } catch (error) {
        console.error(error);
        toast.error("Failed to process your comment");
      }
    },
    [
      addComment,
      id,
      navigate,
      queryClient,
      lp.initData?.user?.id,
      activeWallet,
      title,
      comment,
      checkTgLink,
      createPaymentOrder,
      refetchPaymentStatus,
    ],
  );

  useEffect(() => {
    if (paymentStatus && paymentOrderId && isPaymentProcessing) {
      if (paymentStatus.status === "received" || paymentStatus.status === "captured") {
        setIsPaymentProcessing(false);
        setPaymentOrderId(null);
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
        setIsPaymentProcessing(false);
        setPaymentOrderId(null);
        toast.error(`Payment ${paymentStatus.status}`);
      }
    }
  }, [
    paymentStatus,
    paymentOrderId,
    isPaymentProcessing,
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
      secondary={{ title: "Remove External Links", onClick: handleClearComment }}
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
