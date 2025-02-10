/* eslint-disable react/jsx-sort-props */
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CommentsPage } from "@arc/ui/features/catalog/comments-page";
import { useAllComments } from "@/api/catalog/useAllComments";
import { ScrollToTopOnMount } from "@/components/ScrollToTopOnMount";
import { CatalogRoute } from "@/constants/routes";
import { useLaunchParams } from "@telegram-apps/sdk-react";
import { showMenuAtom } from "@/atoms/ui";
import { useAtomValue, useSetAtom } from "jotai";
import { catalogCommentStateAtom } from "@/atoms/catalog";
import toast from "react-hot-toast";
import { formatRelativeTime } from "@/utils/format";

export const Comments: React.FC = () => {
  const { id } = useParams();
  const lp = useLaunchParams();
  const showMenu = useSetAtom(showMenuAtom);
  const navigate = useNavigate();
  const commentState = useAtomValue(catalogCommentStateAtom);
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAllComments({ 
    appId: id,
    page,
    size: 20
  });

  const [isCommentOpen, setIsCommentOpen] = useState(false);

  const handleLoadMore = useCallback(() => {
    setPage(prev => prev + 1);
  }, []);
  
  const handleNewComment = useCallback(() => {
    if (!id) return;
    if (commentState.commentAlreadyLeaved) {
      toast.error("You have already left a comment"); // TODO: i18n
      return;
    }
    const newCommentPath = CatalogRoute.newComment.replace(':id', id);
    navigate(newCommentPath, { replace: true });
  }, [id, navigate, commentState.commentAlreadyLeaved]);

  useEffect(() => {
    setIsCommentOpen(true);
  }, []);

  useEffect(() => {
    if (isCommentOpen) {
      showMenu(false);
    } else {
      showMenu(true);
    }

    return () => {
      showMenu(true);
    };
  }, [showMenu, isCommentOpen]);

  return (
    <>
      <ScrollToTopOnMount />
      <CommentsPage
        comments={data?.comments.map(comment => ({
          title: comment.title,
          text: comment.text,
          tgName: lp.initData?.user?.username || "",
          createdAt: comment.createdAt
        }))}
        isLoading={isLoading}
        onNewCommentClick={handleNewComment}
        onLoadMore={handleLoadMore}
        hasMore={data ? data.page < data.pages : false}
        formatRelativeTime={formatRelativeTime}
      />
    </>
  );
};
