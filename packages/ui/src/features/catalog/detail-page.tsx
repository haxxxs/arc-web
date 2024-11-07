import { useState } from "react";

import { LogoFillIcon } from "@/assets/icons/logo-fill";
import { LogoOutlineIcon } from "@/assets/icons/logo-outline";
import { Send2Icon } from "@/assets/icons/send-2";
import { VerifiedIcon } from "@/assets/icons/verified";
import { HorizontalScroller } from "@/primitives/horizontal-scroller";
import { List } from "@/primitives/list";
import { ListItem } from "@/primitives/list-item";
import { cn } from "@/utils/cn";
import { getImageUrl } from "@/utils/get-image-url";

import AppIcon from "./app-icon/app-icon";

interface Resource {
  type: "telegram" | "jetton" | "web";
  title: string;
  icon: string;
  url?: string;
}

interface App {
  id: string;
  title: string;
  subtitle: string;
  isPartner: boolean;
  icon: string;
  description: string;
  categoryId: string;
  gallery: string[];
  resources: Resource[];
  slug: string;
  url: string;
}

interface DetailPageProps {
  app: App;
  onResourceClick: (url: string) => void;
}

const resourceTypesMap = {
  telegram: "Telegram",
  jetton: "Jetton",
  web: "Web Page",
};

export const DetailPage: React.FC<DetailPageProps> = ({ app, onResourceClick }) => {
  const [isTextHidden, setTextHidden] = useState(() => app.description.length > 250);
  return (
    <div>
      <div className="flex w-full gap-4 rounded-[20px]">
        <div className="relative flex h-24 w-24">
          <img
            alt={app.title}
            className={cn("h-24 w-24 rounded-[20px] object-cover", { "border-accent border-[3px]": app.isPartner })}
            src={getImageUrl(app.icon)}
          />
          {app.isPartner && (
            <div className="bg-accent bg-background-primary border-accent absolute bottom-1 right-1 z-10 flex h-6 w-6 translate-x-1/2 translate-y-1/2 transform items-center justify-center rounded-full border-2">
              <LogoFillIcon className="h-4 fill-white stroke-white" />
            </div>
          )}
          {app.isPartner && <AppIcon borderRadius="20px" />}
        </div>

        <div className="flex w-full flex-col justify-around">
          <div className="flex min-h-24 flex-col">
            <span className="text-text mt-2 flex font-medium">
              <span className="text-title-1 max-w-[calc(100%-24px)] [word-break:break-word]">
                {app.title}
                {app.isPartner && (
                  <span className="ml-1 inline-flex">
                    <VerifiedIcon />
                  </span>
                )}
              </span>
            </span>
            <span className="text-subhead text-text-secondary mb-2 mt-1 font-medium">
              <span className="whitespace-wrap">{app.subtitle}</span>
            </span>
            <div className="mt-auto flex items-end justify-between gap-4">
              <button
                className="bg-accent border-accent flex items-center justify-center rounded-2xl border-2 px-4 py-1"
                type="button"
                onClick={() => app.url && onResourceClick(app.url)}
              >
                <p className="text-headline font-medium text-white">Play</p>
              </button>

              <button
                className="border-accent right-4 flex items-center justify-center rounded-2xl border-2 px-6 py-1"
                type="button"
                onClick={() => {}}
              >
                <LogoOutlineIcon className="stroke-accent h-4 w-4" />
                <p className="text-headline text-accent ml-1 font-medium">350k+</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <h1 className="text-title-2 font-medium">Take part in competition</h1>
        <div className="bg-background-secondary text-text rounded-2xl p-4">
          <p>
            Become a participant in weekly prize distribution! Each week, you stand a chance to win exciting prizes just
            by joining.
          </p>
        </div>
        <button
          className="text-headline border-accent text-accent flex w-full items-center justify-center rounded-2xl border py-3 font-medium"
          type="button"
        >
          Participate
        </button>
      </div>

      {app.description && (
        <div className="mt-6">
          <h1 className="text-title-2 font-medium">Description</h1>
          <div className="bg-background-secondary text-text relative mt-4 rounded-2xl p-4">
            <p
              className={cn("relative line-clamp-5 overflow-hidden text-ellipsis whitespace-pre-wrap transition-all", {
                "line-clamp-none": !isTextHidden,
              })}
            >
              {app.description}
            </p>

            {app.description.length > 250 && (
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

      {app.gallery.length > 0 && (
        <HorizontalScroller<string>
          className="mb-4 mt-2 gap-4"
          items={app.gallery}
          renderItem={({ item, isSnapPoint }) => (
            <li
              key={item}
              className={cn(
                "mt-5 flex w-3/4 flex-shrink-0 items-center justify-center rounded-2xl",
                isSnapPoint && "snap-start",
              )}
            >
              <img alt={app.title} className="h-full w-full rounded-2xl object-cover" src={getImageUrl(item)} />
            </li>
          )}
          showDots={false}
        />
      )}

      {app.resources.length > 0 && (
        <div>
          <h1 className="text-title-2 mt-5 font-medium">Project Resources</h1>
          <List className="mb-4 mt-2" withGap>
            {app.resources.map((item) => (
              <ListItem
                key={item.title}
                leftBottomText={<p className="text-text text-base">{item.title}</p>}
                leftIcon={<img alt={item.title} className="h-12 w-12 rounded-full" src={getImageUrl(item.icon)} />}
                leftTopText={
                  <div className="flex items-center gap-1">
                    {item.type === "telegram" && <Send2Icon className="stroke-accent" />}
                    <p className="text-subhead text-accent">{resourceTypesMap[item.type]}</p>
                  </div>
                }
                onClick={() => item.url && onResourceClick(item.url)}
              />
            ))}
          </List>
        </div>
      )}
    </div>
  );
};
