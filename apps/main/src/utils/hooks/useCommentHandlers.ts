import { useCallback, useState } from "react";
import toast from "react-hot-toast";

export interface CommentState {
  title: string;
  comment: string;
  isCommentFocused: boolean;
  textareaHeight: string | undefined;
}

export interface CommentHandlers {
  handleClearComment: () => void;
  handleTitleChange: (value: string) => void;
  handleCommentChange: (value: string) => void;
  handleCommentFocus: (focused: boolean) => void;
  handleTextareaHeightChange: (height: string | undefined) => void;
  hasExternalLink: () => boolean;
}

const URL_REGEX =
  /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z]{2,})+(?:\/[^\s]*)?/g;

export const useCommentHandlers = (initialData?: {
  title?: string;
  comment?: string;
}): [CommentState, CommentHandlers] => {
  const [title, setTitle] = useState(initialData?.title || "");
  const [comment, setComment] = useState(initialData?.comment || "");
  const [isCommentFocused, setIsCommentFocused] = useState(false);
  const [textareaHeight, setTextareaHeight] = useState<string | undefined>(
    undefined
  );

  const handleClearComment = useCallback(() => {
    setComment("");
    toast.success("External links removed");
  }, []);

  const handleTitleChange = useCallback((value: string) => {
    setTitle(value);
  }, []);

  const handleCommentChange = useCallback((value: string) => {
    setComment(value);
  }, []);

  const handleCommentFocus = useCallback((focused: boolean) => {
    setIsCommentFocused(focused);
  }, []);

  const handleTextareaHeightChange = useCallback(
    (height: string | undefined) => {
      setTextareaHeight(height);
    },
    []
  );

  const hasExternalLink = useCallback(() => {
    const matches = comment.match(URL_REGEX);
    return matches !== null;
  }, [comment]);

  return [
    { title, comment, isCommentFocused, textareaHeight },
    {
      handleClearComment,
      handleTitleChange,
      handleCommentChange,
      handleCommentFocus,
      handleTextareaHeightChange,
      hasExternalLink,
    },
  ];
};
