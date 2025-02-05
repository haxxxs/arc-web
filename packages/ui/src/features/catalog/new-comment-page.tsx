/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { useMemo, useRef } from "react";

import { LogoFillIcon } from "@/assets/icons/logo-fill";
import { Warning2Icon } from "@/assets/icons/warning-2";
import { ListItem } from "@/primitives/list-item";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

import AppIcon from "./components/app-icon";
import { NewCommentSkeleton } from "./components/new-comment-skeleton";
import { useTranslation } from "@arc/i18n";

export interface NewCommentPageProps {
  appTitle?: string;
  appSubtitle?: string;
  appIcon?: string | null;
  appPartner?: boolean;
  pageTitle?: string;
  isLoading: boolean;
  isError: boolean;
  comment: string;
  hasExternalLink: boolean;
  isCommentFocused: boolean;
  textareaHeight: string | undefined;
  title: string;
  onCommentChange: (value: string) => void;
  onCommentFocus: (focused: boolean) => void;
  onTextareaHeightChange: (height: string | undefined) => void;
  onTitleChange: (value: string) => void;
}

const URL_REGEX = /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z]{2,})+(?:\/[^\s]*)?/g;

export const NewCommentPage: React.FC<NewCommentPageProps> = ({
  appTitle,
  appPartner,
  appSubtitle,
  appIcon,
  pageTitle,
  comment,
  hasExternalLink,
  isCommentFocused,
  isLoading,
  isError,
  textareaHeight,
  title,
  onCommentChange,
  onCommentFocus,
  onTextareaHeightChange,
  onTitleChange,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { t } = useTranslation("catalog");

  const commentWithLinks = useMemo(() => {
    if (isCommentFocused || !hasExternalLink) return null;

    let lastIndex = 0;
    const parts: (string | JSX.Element)[] = [];
    const matches = Array.from(comment.matchAll(URL_REGEX));

    if (matches.length === 0) {
      return null;
    }

    matches.forEach((match) => {
      const url = match[0];
      const startIndex = match.index as number;

      if (startIndex > lastIndex) {
        parts.push(comment.slice(lastIndex, startIndex));
      }

      const fullUrl = url.startsWith("http") ? url : `https://${url}`;
      parts.push(
        <a
          key={startIndex}
          className="text-accent hover:underline"
          href={fullUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          {url}
        </a>
      );

      lastIndex = startIndex + url.length;
    });

    if (lastIndex < comment.length) {
      parts.push(comment.slice(lastIndex));
    }

    return parts.length > 0 ? <div className="whitespace-pre-wrap">{parts}</div> : null;
  }, [comment, isCommentFocused, hasExternalLink]);

  if (isError) return "Error";
  if (isLoading || !appTitle) return <NewCommentSkeleton />;

  return (
    <div className="bg-background fixed inset-0 z-50 flex flex-col px-4 py-4">
      <div className="flex flex-1 flex-col gap-4 pb-20">
        <div className="text-title-1 text-text font-medium">{pageTitle}</div>

        <ListItem
          className="bg-background px-0"
          leftBottomText={appSubtitle}
          leftIcon={
            <div className="relative h-14 w-14">
              <img
                alt={appTitle}
                className={cn("h-full w-full rounded-xl object-cover", { "border-accent border-[3px]": appPartner })}
                src={getImageUrl(appIcon ?? null)}
              />
              {appPartner && (
                <div className="bg-accent bg-background-primary border-accent absolute bottom-1 right-1 z-10 flex h-4 w-4 translate-x-1/2 translate-y-1/2 transform items-center justify-center rounded-full border-2">
                  <LogoFillIcon className="h-3 fill-white stroke-white" />
                </div>
              )}
              <AppIcon borderRadius="12px" />
            </div>
          }
          leftTopText={<div className="text-headline font-medium">{appTitle}</div>}
        />

        <div className={cn("bg-background-secondary rounded-2xl px-4 py-5", { "px-4 py-3": title.length > 0 })}>
          <div className="relative flex flex-col">
            {title.length > 0 && (
              <div className="flex items-start justify-between">
                <div className="text-text-secondary text-caption-2">{t("COMMENTS.HEADER")}</div>
                <div className="text-text-secondary text-caption-2">{title.length}/40</div>
              </div>
            )}
            <textarea
              className="text-text placeholder:text-text-secondary w-full bg-transparent outline-none resize-none"
              maxLength={40}
              placeholder={title.length === 0 ? t("COMMENTS.HEADER") : undefined}
              rows={1}
              style={{ resize: "none" }}
              value={title}
              onChange={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = e.target.scrollHeight + 'px';
                onTitleChange(e.target.value);
              }}
            />
          </div>
        </div>

        <div className={cn("bg-background-secondary rounded-2xl px-4 py-5", { "px-4 py-3": comment.length > 0 })}>
          <div className="relative flex flex-col">
            {comment.length > 0 && (
              <div className="flex items-start justify-between">
                <div className="text-text-secondary text-caption-2">{t("COMMENTS.COMMENT")}</div>
                <div className="text-text-secondary text-caption-2">{comment.length}/120</div>
              </div>
            )}
            {isCommentFocused ? (
              <textarea
                ref={textareaRef}
                className="text-text placeholder:text-text-secondary w-full bg-transparent outline-none resize-none break-words"
                maxLength={120}
                placeholder={comment.length === 0 ? t("COMMENTS.COMMENT") : undefined}
                rows={1}
                style={{
                  resize: "none",
                  height: textareaHeight,
                  wordBreak: "break-word",
                  overflowWrap: "break-word"
                }}
                value={comment}
                onBlur={() => {
                  onCommentFocus(false);
                  if (comment.length === 0) {
                    onTextareaHeightChange(undefined);
                  }
                }}
                onChange={(e) => {
                  e.target.style.height = "auto";
                  const newHeight = e.target.value.length > 0 ? `${e.target.scrollHeight}px` : undefined;
                  e.target.style.height = newHeight || "auto";
                  onTextareaHeightChange(newHeight);
                  onCommentChange(e.target.value);
                }}
                onFocus={(e) => {
                  const { length } = e.target.value;
                  e.target.setSelectionRange(length, length);
                }}
              />
            ) : (
              <div
                className="text-text w-full cursor-text whitespace-pre-wrap min-h-[24px] break-words"
                style={{
                  ...(textareaHeight ? { minHeight: textareaHeight } : {}),
                  wordBreak: "break-word",
                  overflowWrap: "break-word"
                }}
                onClick={() => {
                  onCommentFocus(true);
                  setTimeout(() => {
                    if (textareaRef.current) {
                      textareaRef.current.focus();
                      const { length } = comment;
                      textareaRef.current.setSelectionRange(length, length);
                    }
                  }, 0);
                }}
              >
                {commentWithLinks || (
                  <span className="text-text-secondary">
                    {comment.length === 0 ? t("COMMENTS.COMMENT") : comment}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {hasExternalLink && (
          <div className="bg-background-secondary flex items-start gap-3 rounded-2xl px-4 py-3">
            <div>
              <Warning2Icon className="fill-none stroke-accent" />
            </div>
            <div className="flex flex-col gap-1">
              <div className="text-text text-body-1">{t("COMMENTS.EXTERNAL_LINK_ADDED_TO_COMMENT")}</div>
              <div className="text-text-secondary text-caption-1">
                {t("COMMENTS.YOU_NEED_TO_PAY_10_ARC_TO_PUBLISH_YOUR_COMMENT")}
              </div>
            </div>
          </div>
        )}

        <div className="text-text-secondary mt-auto text-sm">
          {t("COMMENTS.PLATFORM_RESERVES_THE_RIGHT_TO_DELETE_COMMENTS_THAT_VIOLATE")}{" "}
          <a className="text-accent" href="https://telegram.org/tos" rel="noopener noreferrer" target="_blank">
            {t("COMMENTS.TELEGRAM_TERMS_OF_SERVICE")}
          </a >
        </div >
      </div >
    </div >
  );
};
