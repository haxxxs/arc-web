import type { NewCommentPageHandle } from "@arc/ui/features/catalog/new-comment-page";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

import { useLaunchParams } from "@telegram-apps/sdk-react";
import { useSetAtom } from "jotai";
import { useQueryClient } from "@tanstack/react-query";

import { useTonWallet } from "@arc/sdk";
import { NewCommentPageRef } from "@arc/ui/features/catalog/new-comment-page";

import { useAddComment } from "@/api/catalog/useAddComment";
import { useApp } from "@/api/catalog/useApp";
import { showMenuAtom } from "@/atoms/ui";
import { ShowMainButton } from "@/components/MainButton";

export const NewComment: React.FC = () => {
  const { id } = useParams();
  const { mutate: addComment } = useAddComment(id);
  const lp = useLaunchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const showMenu = useSetAtom(showMenuAtom);

  const { data, isLoading, isError } = useApp(id, lp.initData?.user?.id);

  const [isNewCommentOpen, setIsNewCommentOpen] = useState(false);

  const activeWallet = useTonWallet();

  const newCommentRef = useRef<NewCommentPageHandle>(null);

  const handleAddComment = useCallback(
    (title: string, text: string, tgName: string, tgId: number) => {
      if (!tgName) {
        toast.error("Could not get Telegram username");
        return;
      }

      addComment(
        {
          title,
          text,
          tgName,
          tgId,
        },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({
              queryKey: ["catalog/app", id, lp.initData?.user?.id],
            });
            setIsNewCommentOpen(false);
            navigate(`/catalog/${id}`, { replace: true });
          },
        }
      );
    },
    [addComment, id, navigate, queryClient, lp.initData?.user?.id]
  );

  const handleConfirmComment = useCallback(() => {
    const commentData = newCommentRef.current?.getCommentData();
    if (!commentData?.title.trim() || !commentData?.comment.trim()) {
      toast.error("Please enter both a header and a comment.");
      return;
    }
    if (!activeWallet) {
      toast.error("Please, create your wallet first");
      return;
    }
    handleAddComment(
      commentData.title,
      commentData.comment,
      lp.initData?.user?.username || "",
      lp.initData?.user?.id || 0
    );
  }, [handleAddComment, activeWallet, lp.initData?.user]);

  useEffect(() => {
    setIsNewCommentOpen(true);
  }, []);

  useEffect(() => {
    if (isNewCommentOpen) {
      showMenu(false);
    } else {
      showMenu(true);
    }

    return () => {
      showMenu(true);
    };
  }, [showMenu, isNewCommentOpen]);

  return (
    <ShowMainButton title="Submit" onClick={handleConfirmComment}>
      <NewCommentPageRef
        ref={newCommentRef}
        appIcon={data?.icon}
        appPartner={data?.isPartner}
        appSubtitle={data?.subtitle}
        appTitle={data?.title}
        isError={isError}
        isLoading={isLoading}
        isOpen={isNewCommentOpen}
      />
    </ShowMainButton>
  );
};
