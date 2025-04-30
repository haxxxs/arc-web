/* eslint-disable react/jsx-sort-props */
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CommentsPage } from "@arc/ui/features/catalog/comments-page";
import { useAllCommentsQuery } from "@arc/shared/api/catalog/useAllCommentsQuery";
import { ScrollToTopOnMount } from "@/components/ScrollToTopOnMount";
import { CatalogRoute } from "@/constants/routes";
import { useLaunchParams } from "@telegram-apps/sdk-react";
import { showMenuAtom } from "@/atoms/ui";
import { useAtomValue, useSetAtom } from "jotai";
import { catalogCommentStateAtom } from "@/atoms/catalog";
import toast from "react-hot-toast";
import { useFormatter } from "@arc/shared/hooks/useFormatter";

export const Comments: React.FC = () => {
  const { id } = useParams();
  const lp = useLaunchParams();
  const showMenu = useSetAtom(showMenuAtom);
  const navigate = useNavigate();
  const { formatRelativeTime } = useFormatter();
  const commentState = useAtomValue(catalogCommentStateAtom);
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAllCommentsQuery({
    appId: id,
    page,
    size: 20
  });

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
    showMenu(false);

    return () => {
      showMenu(true);
    };
  }, [showMenu]);

  return (
    <>
      <ScrollToTopOnMount />
      <CommentsPage
        comments={data?.comments
          .filter(comment =>
            comment.isVisible || comment.tgName === lp.initData?.user?.username
          )
          .map(comment => ({
            title: comment.title,
            text: comment.text,
            tgName: comment.tgName,
            createdAt: comment.createdAt,
            isVisible: comment.isVisible,
            details: comment.details,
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
