import { useEffect, useState } from "react";

import { useTranslation } from "@arc/i18n";

import { AddCircleIcon } from "@/assets/icons/add-circle";
import { CoinIcon } from "@/assets/icons/coin";
import { CrownIcon } from "@/assets/icons/crown";
import { CupIcon } from "@/assets/icons/cup";
import { GhostIcon } from "@/assets/icons/ghost";
import { GlobalIcon } from "@/assets/icons/global";
import { HeartIcon } from "@/assets/icons/heart";
import { LinkIcon } from "@/assets/icons/link";
import { Lock1Icon } from "@/assets/icons/lock-1";
import { LogoFillIcon } from "@/assets/icons/logo-fill";
import { PetIcon } from "@/assets/icons/pet";
import { Send2Icon } from "@/assets/icons/send-2";
import { VerifiedIcon } from "@/assets/icons/verified";
import { HorizontalScroller } from "@/primitives/horizontal-scroller";
import { Image } from "@/primitives/image";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";
import { Edit2Icon } from "@/assets/icons/edit-2";

import AppIcon from "./components/app-icon";
import { DetailSkeleton } from "./components/detail-skeleton";
import { LoaderIcon } from "@/assets/icons/loader";

interface Resource {
  type: "telegram" | "jetton" | "website";
  title: string;
  icon: string;
  url?: string;
}

interface Comment {
  tgName: string;
  title: string;
  text: string;
  appId: string;
  isVisible: boolean;
  createdAt: string;
  modifiedAt: string;
  details?: string;
}

interface App {
  id: string;
  title: string;
  subtitle: string;
  isPartner: boolean;
  ratings: {
    numberOfVotes: number;
  };
  icon: string;
  description: string;
  gallery: string[];
  resources: Resource[];
  url: string;
}

interface DetailPageProps {
  comment: Comment | undefined;
  data: App | undefined;
  isError: boolean;
  isLoading: boolean;
  onResourceClick: (url: string, isTelegramHost?: boolean) => void;
  onDisabledRatingCategoryClick: () => void;
  onVoteClick: () => void;
  onCopyLink?: (url: string) => void;
  onNewCommentClick: () => void;
  onEditCommentClick: () => void;
  onSeeAllCommentsClick: () => void;
  formatRelativeTime?: (date: Date | undefined, lang?: string) => string;
}

const resourceTypesMap = {
  telegram: "Telegram",
  jetton: "Jetton",
  website: "Web Page",
};

export const DetailPage: React.FC<DetailPageProps> = ({
  comment,
  data,
  isError,
  isLoading,
  onResourceClick,
  onDisabledRatingCategoryClick,
  onVoteClick,
  onCopyLink,
  onNewCommentClick,
  onEditCommentClick,
  onSeeAllCommentsClick,
  formatRelativeTime,
}) => {
  const { t } = useTranslation("catalog");
  const [isTextHidden, setTextHidden] = useState(false);
  const formatCommentTime = (dateString: string) => {
    if (!formatRelativeTime) return dateString;
    return formatRelativeTime(new Date(dateString));
  };

  useEffect(() => {
    if (data?.description) {
      setTextHidden(data?.description.length > 250);
    }
  }, [data?.description]);

  if (isError) return "Error";
  if (isLoading || !data) return <DetailSkeleton />;

  return (
    <div>
      <div className="flex w-full flex-col gap-4">
        <div className="flex gap-4">
          <div className="relative flex h-24 w-24">
            <Image
              alt={data.title}
              className={cn("h-24 w-24 rounded-[20px] object-cover", { "border-accent border-[3px]": data.isPartner })}
              src={getImageUrl(data.icon)}
            />
            {data.isPartner && (
              <div className="bg-accent bg-background-primary border-accent absolute bottom-1 right-1 z-10 flex h-6 w-6 translate-x-1/2 translate-y-1/2 transform items-center justify-center rounded-full border-2">
                <LogoFillIcon className="h-4 fill-white stroke-white" />
              </div>
            )}
            {data.isPartner && <AppIcon borderRadius="20px" />}
          </div>

          <div className="flex flex-col">
            <span className="text-text mt-2 flex font-medium">
              <span
                className={cn("text-title-1 [word-break:break-word]", {
                  "max-w-[calc(100%-24px)]": data.isPartner,
                })}
              >
                {data.title}
                {data.isPartner && (
                  <span className="ml-1 inline-flex">
                    <VerifiedIcon />
                  </span>
                )}
              </span>
            </span>
            <span className="text-subhead text-text-secondary mt-1 font-medium">
              <span className="whitespace-wrap">{data.subtitle}</span>
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="bg-accent border-accent flex items-center justify-center rounded-2xl border-2 px-5 py-2"
            type="button"
            onClick={() => data.url && onResourceClick(data.url)}
          >
            <p className="text-headline font-medium text-white">{t("DETAIL.PLAY")}</p>
          </button>

          <button
            className="border-accent flex items-center justify-center gap-2 rounded-2xl border-2 px-6 py-2"
            type="button"
            onClick={onVoteClick}
          >
            <LogoFillIcon className="fill-accent h-5 w-5" />
            <p className="text-headline text-accent font-medium">{t("DETAIL.VOTE")}</p>
          </button>
          <button
            className="border-accent flex items-center justify-center rounded-2xl border-2 px-2 py-2 opacity-50"
            type="button"
          // onClick={onVoteClick}
          >
            <HeartIcon className="stroke-accent h-5 w-5" />
          </button>
          <button
            className="border-accent flex items-center justify-center rounded-2xl border-2 px-2 py-2"
            type="button"
            onClick={() => {
              if (data.url) {
                onCopyLink?.(data.url);
              }
            }}
          >
            <LinkIcon className="stroke-accent h-5 w-5" />
          </button>
        </div>
      </div>

      {data.gallery.length > 0 && (
        <HorizontalScroller<string>
          className="mb-4 mt-2 gap-4"
          items={data.gallery}
          renderItem={({ item, isSnapPoint }) => (
            <li
              key={item}
              className={cn(
                "mt-5 flex w-3/4 flex-shrink-0 items-center justify-center rounded-2xl",
                isSnapPoint && "snap-start",
              )}
            >
              <Image alt={data.title} className="h-full w-full rounded-2xl object-cover" src={getImageUrl(item)} />
            </li>
          )}
          showDots={false}
        />
      )}

      {data.description && (
        <div className="mt-6">
          <h2 className="text-title-1 text-text font-medium">Description</h2>
          <div className="bg-background-secondary text-text relative mt-4 rounded-2xl p-4">
            <p
              className={cn("relative line-clamp-5 overflow-hidden text-ellipsis whitespace-pre-wrap transition-all", {
                "line-clamp-none": !isTextHidden,
              })}
            >
              {data.description}
            </p>

            {data.description.length > 250 && (
              <button
                className="text-accent w-full text-right"
                type="button"
                onClick={() => setTextHidden((prev) => !prev)}
              >
                {isTextHidden ? t("DETAIL.MORE") : t("DETAIL.HIDE")}
              </button>
            )}
          </div>
        </div>
      )}
      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-title-1 text-text font-medium">Comments</h2>
          {comment &&
            <button
              className="bg-transparent text-accent font-medium"
              type="button"
              onClick={onSeeAllCommentsClick}
            >
              See All
            </button>
          }
        </div>
        <div className="mt-4">
          {!comment ? (
            <div className="bg-background-secondary rounded-2xl p-4 mb-4">
              No comments yet
            </div>
          ) : (
            <div key={comment.title} className={`${!comment.isVisible ? 'bg-[#E2F3FC] dark:bg-[#173746]' : 'bg-background-secondary'} rounded-2xl p-4 mb-4 last:mb-0`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                  <span className="text-white text-sm">{comment.tgName.charAt(0)}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-headline font-medium ${!comment.isVisible ? 'text-black dark:text-white' : 'text-text'}`}>{comment.tgName}</span>
                    {(() => {
                      if (comment.isVisible) {
                        return <span className="text-text-secondary">{formatCommentTime(comment.createdAt)}</span>;
                      } else if (comment.details) {
                        return (
                          <div className="flex items-center gap-2">
                            <div className="h-6 px-2 gap-1 rounded-[8px] bg-[#FE3939]/5 flex items-center text-negative text-subhead justify-center">
                              Rejected
                            </div>
                          </div>
                        );
                      } else {
                        return (
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-6 gap-1 rounded-[8px] bg-[#818C99]/10 flex items-center text-text-secondary text-subhead justify-center">
                              Review
                              <LoaderIcon className="stroke-accent animate-spin" />
                            </div>
                          </div>
                        );
                      }
                    })()}
                  </div>
                </div>
                <h3 className="text-text font-medium mb-2">{item.title}</h3>
                <p className="text-text">{item.text}</p>
              </div>
              <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
              <h3 className={`font-medium pt-2 mb-2 ${!comment.isVisible ? 'text-black dark:text-white' : 'text-text'}`}>{comment.title}</h3>
              <p className={`${!comment.isVisible ? 'text-black dark:text-white' : 'text-text'}`}>{comment.text}</p>
            </div>
          )}
          <div className="flex flex-col gap-4 mt-4">
            <button
              key={comment?.title}
              className="text-headline bg-background-secondary text-accent flex w-full items-center justify-center gap-2 rounded-2xl py-3 font-medium"
              type="button"
              onClick={comment?.details ? onEditCommentClick : onNewCommentClick}
            >
              <Edit2Icon className="stroke-accent" />
              {comment?.details ? "Edit" : "New Comment"}
            </button>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-title-2 text-text mt-5 font-medium">{t("DETAIL.RATINGS")}</h2>
        <List className="mb-4 mt-2" withGap>
          <ListItem
            leftIcon={<CrownIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">{t("DETAIL.OVERALL_VOTES")}</p>}
            rightTopText={<p className="text-text min-w-6 text-center text-base">{data.ratings.numberOfVotes}</p>}
          />
          <ListItem
            className="opacity-25"
            leftIcon={<CupIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">{t("DETAIL.HIGH_QUALITY_GAMEPLAY")}</p>}
            rightIcon={<Lock1Icon className="fill-text h-6 w-6" />}
            onClick={onDisabledRatingCategoryClick}
          />
          <ListItem
            className="opacity-25"
            leftIcon={<GhostIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">{t("DETAIL.BEAUTIFUL_PERSONAGES")}</p>}
            rightIcon={<Lock1Icon className="fill-text h-6 w-6" />}
            onClick={onDisabledRatingCategoryClick}
          />
          <ListItem
            className="opacity-25"
            leftIcon={<PetIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">{t("DETAIL.LARGE_NUMBER_OF_LEVELS")}</p>}
            rightIcon={<Lock1Icon className="fill-text h-6 w-6" />}
            onClick={onDisabledRatingCategoryClick}
          />
          <ListItem
            className="opacity-25"
            leftIcon={<LogoFillIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">{t("DETAIL.START_A_NEW_RATING")}</p>}
            rightIcon={<AddCircleIcon className="fill-accent h-6 w-6" />}
            onClick={onDisabledRatingCategoryClick}
          />
        </List>
      </div>

      {data.resources.length > 0 && (
        <div>
          <h2 className="text-title-2 text-text mt-5 font-medium">{t("DETAIL.PROJECT_RESOURCES")}</h2>
          <List className="mb-4 mt-2" withGap>
            {data.resources.map((item) => (
              <ListItem
                key={item.title}
                leftBottomText={
                  <p className="text-text text-base">{(item.type === "website" && item.url) || item.title}</p>
                }
                leftIcon={<Image alt={item.title} className="h-12 w-12 rounded-full" src={getImageUrl(item.icon)} />}
                leftTopText={
                  <div className="flex items-center gap-1">
                    {item.type === "telegram" && <Send2Icon className="stroke-accent" />}
                    {item.type === "website" && <GlobalIcon className="stroke-accent" />}
                    {item.type === "jetton" && <CoinIcon className="stroke-accent" />}
                    <p className="text-subhead text-accent">{resourceTypesMap[item.type]}</p>
                  </div>
                }
                onClick={() => item.url && onResourceClick(item.url, item.type === "telegram")}
              />
            ))}
          </List>
        </div>
      )}
    </div>
  );
};
