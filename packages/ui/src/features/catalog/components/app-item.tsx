import React from "react";

import { ArrowRightIcon } from "@/assets/icons/arrow-right";
import { LogoFillIcon } from "@/assets/icons/logo-fill";
import AppIcon from "@/features/catalog/components/app-icon";
import { Image } from "@/primitives/image";
import { ListItem } from "@/primitives/list-item";
import { cn } from "@/utils/cn";

interface AppItemProps {
  title: React.ReactNode;
  subtitle: React.ReactNode;
  icon: string;
  isPartner?: boolean;
  onClick?: () => void;
  index?: number;
  indent?: string;
}

export const AppItem: React.FC<AppItemProps> = ({
  title,
  subtitle,
  icon,
  isPartner,
  onClick,
  index,
  indent = "sm",
}) => (
  <ListItem
    className="h-[82px] w-full"
    leftBottomText={<div className="line-clamp-2">{subtitle}</div>}
    leftIcon={
      <div className="text-text-secondary flex items-center gap-3">
        {index !== undefined && (
          <div
            className={cn("text-headline text-center", {
              "w-[24px]": indent === "sm",
              "w-[30px]": indent === "md",
              "w-[36px]": indent === "lg",
            })}
          >
            {index + 1}.
          </div>
        )}

        <div className="relative">
          <Image
            // TODO: fix alt
            alt=""
            className={cn("h-14 w-14 rounded-2xl", { "border-accent border-[3px]": isPartner })}
            src={icon}
          />
          {isPartner && (
            <>
              <div className="bg-accent bg-background-primary border-accent absolute bottom-1 right-1 z-10 flex h-4 w-4 translate-x-1/2 translate-y-1/2 transform items-center justify-center rounded-full border-2">
                <LogoFillIcon className="h-3 w-3" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <AppIcon borderRadius="16px" />
              </div>
            </>
          )}
        </div>
      </div>
    }
    leftTopText={<div className="line-clamp-1 overflow-hidden text-ellipsis">{title}</div>}
    rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
    withSeparator
    onClick={onClick}
  />
);
