import { useEffect, useState } from "react";

import { AddCircleIcon } from "@/assets/icons/add-circle";
import { CoinIcon } from "@/assets/icons/coin";
import { CrownIcon } from "@/assets/icons/crown";
import { CupIcon } from "@/assets/icons/cup";
import { GhostIcon } from "@/assets/icons/ghost";
import { GlobalIcon } from "@/assets/icons/global";
import { Lock1Icon } from "@/assets/icons/lock-1";
import { LogoFillIcon } from "@/assets/icons/logo-fill";
import { LogoOutlineIcon } from "@/assets/icons/logo-outline";
import { PetIcon } from "@/assets/icons/pet";
import { Send2Icon } from "@/assets/icons/send-2";
import { VerifiedIcon } from "@/assets/icons/verified";
import { HorizontalScroller } from "@/primitives/horizontal-scroller";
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
  comment: Comment[] | undefined;
  data: App | undefined;
  isError: boolean;
  isLoading: boolean;
  onResourceClick: (url: string, isTelegramHost?: boolean) => void;
  onDisabledRatingCategoryClick: () => void;
  onVoteClick: () => void;
  onTakeParticipationClick: () => void;
  onNewCommentClick: () => void;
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
  onTakeParticipationClick,
  onNewCommentClick,
  onSeeAllCommentsClick,
  formatRelativeTime,
}) => {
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
      <div className="flex w-full gap-4 rounded-[20px]">
        <div className="relative flex h-24 w-24">
          <img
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

        <div className="flex w-full flex-col justify-around">
          <div className="flex min-h-24 flex-col">
            <span className="text-text mt-2 flex font-medium">
              <span className="text-title-1 text-text max-w-[calc(100%-24px)] [word-break:break-word]">
                {data.title}
                {data.isPartner && (
                  <span className="ml-1 inline-flex">
                    <VerifiedIcon />
                  </span>
                )}
              </span>
            </span>
            <span className="text-subhead text-text-secondary mb-2 mt-1 font-medium">
              <span className="whitespace-wrap">{data.subtitle}</span>
            </span>
            <div className="mt-auto flex items-end justify-between gap-4">
              <button
                className="bg-accent border-accent flex items-center justify-center rounded-2xl border-2 px-4 py-1"
                type="button"
                onClick={() => data.url && onResourceClick(data.url)}
              >
                <p className="text-headline font-medium text-white">Play</p>
              </button>

              <button
                className="border-accent right-4 flex items-center justify-center rounded-2xl border-2 px-6 py-1"
                type="button"
                onClick={onVoteClick}
              >
                <LogoOutlineIcon className="stroke-accent h-4 w-4" />
                <p className="text-headline text-accent ml-1 font-medium">Vote</p>
              </button>
            </div>
          </div>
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
              <img alt={data.title} className="h-full w-full rounded-2xl object-cover" src={getImageUrl(item)} />
            </li>
          )}
          showDots={false}
        />
      )}

      <div className="mt-5 flex flex-col gap-3">
        <h2 className="text-title-2 text-text font-medium">Take part in competition</h2>
        <div className="bg-background-secondary text-text rounded-2xl p-4">
          <p>
            Become a participant in weekly prize distribution! Each week, you stand a chance to win exciting prizes just
            by joining.
          </p>
        </div>
        <button
          className="text-headline border-accent text-accent flex w-full items-center justify-center rounded-2xl border py-3 font-medium"
          type="button"
          onClick={onTakeParticipationClick}
        >
          Participate
        </button>
      </div>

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
                {isTextHidden ? "More" : "Hide"}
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
            comment?.map((item) => (
              <div key={item.title} className={`${!item.isVisible ? 'bg-[#E2F3FC] dark:bg-[#173746]' : 'bg-background-secondary'} rounded-2xl p-4 mb-4 last:mb-0`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
                    <span className="text-white text-sm">{item.tgName.charAt(0)}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className={`text-headline font-medium ${!item.isVisible ? 'text-black dark:text-white' : 'text-text'}`}>{item.tgName}</span>
                      {item.isVisible ? <span className="text-text-secondary">{formatCommentTime(item.createdAt)}</span> : 
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-6 gap-1 rounded-[8px] bg-[#818C99]/10 flex items-center text-text-secondary text-subhead justify-center">
                          Review
                          <LoaderIcon className="stroke-accent animate-spin" /> 
                        </div>
                      </div>}
                    </div>
                  </div>
                </div>
                <div className="-mx-4 h-[1px] shrink-0 bg-black/5 dark:bg-white/5" />
                <h3 className={`font-medium pt-2 mb-2 ${!item.isVisible ? 'text-black dark:text-white' : 'text-text'}`}>{item.title}</h3>
                <p className={`${!item.isVisible ? 'text-black dark:text-white' : 'text-text'}`}>{item.text}</p>
              </div>
            ))
          )}
          <div className="flex flex-col gap-4 mt-4">
            <button
              className="text-headline bg-background-secondary text-accent flex w-full items-center justify-center gap-2 rounded-2xl py-3 font-medium"
              type="button"
              onClick={onNewCommentClick}
            >
              <Edit2Icon className="stroke-accent" />
              New Comment
            </button>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-title-2 text-text mt-5 font-medium">Ratings</h2>
        <List className="mb-4 mt-2" withGap>
          <ListItem
            leftIcon={<CrownIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">Overall Votes</p>}
            rightTopText={<p className="text-text min-w-6 text-center text-base">{data.ratings.numberOfVotes}</p>}
          />
          <ListItem
            className="opacity-25"
            leftIcon={<CupIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">High-quality gameplay</p>}
            rightIcon={<Lock1Icon className="fill-text h-6 w-6" />}
            onClick={onDisabledRatingCategoryClick}
          />
          <ListItem
            className="opacity-25"
            leftIcon={<GhostIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">Beautiful personages</p>}
            rightIcon={<Lock1Icon className="fill-text h-6 w-6" />}
            onClick={onDisabledRatingCategoryClick}
          />
          <ListItem
            className="opacity-25"
            leftIcon={<PetIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">Large number of levels</p>}
            rightIcon={<Lock1Icon className="fill-text h-6 w-6" />}
            onClick={onDisabledRatingCategoryClick}
          />
          <ListItem
            className="opacity-25"
            leftIcon={<LogoFillIcon className="fill-accent h-4 w-4" />}
            leftTopText={<p className="text-text text-base">Start a new rating...</p>}
            rightIcon={<AddCircleIcon className="fill-accent h-6 w-6" />}
            onClick={onDisabledRatingCategoryClick}
          />
        </List>
      </div>

      {data.resources.length > 0 && (
        <div>
          <h2 className="text-title-2 text-text mt-5 font-medium">Project Resources</h2>
          <List className="mb-4 mt-2" withGap>
            {data.resources.map((item) => (
              <ListItem
                key={item.title}
                leftBottomText={
                  <p className="text-text text-base">{(item.type === "website" && item.url) || item.title}</p>
                }
                leftIcon={<img alt={item.title} className="h-12 w-12 rounded-full" src={getImageUrl(item.icon)} />}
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
