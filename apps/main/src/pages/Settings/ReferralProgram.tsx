import React from "react";
import { useTranslation } from "@arc/i18n";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";
import { LogoFillIcon } from "@arc/ui/assets/icons/logo-fill";
import { CopyIcon } from "@arc/ui/assets/icons/copy";
import { ScanBarcodeIcon } from "@arc/ui/assets/icons/scan-barcode";
import { ShareIcon } from "@arc/ui/assets/icons/share";
import { usePlatformFeature } from "@/hooks/platform";
import { cn } from "@arc/ui/cn";

export const ReferralProgram: React.FC = () => {
  const { t } = useTranslation("wallet");
  const { usePlatformData } = usePlatformFeature();
  const { platform } = usePlatformData();

  const referrals = Array(9).fill({
    name: "Account 1",
    username: "@username",
    reward: "50 ARC",
    avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=3"
  });

  return (
    <>
      <div className="flex flex-row w-full justify-between gap-4">
        <div className="flex p-4 flex-col w-full h-32 bg-background-secondary rounded-2xl">
          <p className="text-subhead text-text-secondary">Earn</p>
          <h1 className="text-[32px] text-text font-semibold">20%</h1>
          <p className="text-subhead">from all your referral spends</p>
        </div>
        <div className="flex p-4 flex-col w-full h-32 bg-background-secondary rounded-2xl">
          <p className="text-subhead text-text-secondary">Your frenz</p>
          <h1 className="text-[32px] text-text font-semibold">13</h1>
          <p className="text-subhead">share the fun and unlock benefits</p>
        </div>
      </div>
      <h1 className="text-title-1 text-text mb-2 mt-8 font-medium">Your reward</h1>

      <ListItem
        leftBottomText="Available to claim"
        leftIcon={
          <div className="flex items-center justify-center rounded-full bg-accent p-3">
            <LogoFillIcon className="h-6 w-6 fill-none" />
          </div>
        }
        leftTopText={
          <p className="text-headline font-medium">100 000 ARC</p>
        }
        rightIcon={
          <button className="bg-accent text-white rounded-[20px] px-3 py-2 font-medium text-base" type="button">Claim</button>
        }
      // onClick={handleReferralProgramClick}
      />

      <h1 className="text-title-1 text-text mb-2 mt-8 font-medium">Referrals list</h1>
      <List withGap>
        {referrals.map((ref) => (
          <ListItem
            key={ref.id}
            className="last:mb-20"
            leftBottomText={<div className="text-xs text-text-secondary">{ref.username}</div>}
            leftIcon={<img alt="avatar" className="h-10 w-10 rounded-full" src={ref.avatar} />}
            leftTopText={<div className="font-medium">{ref.name}</div>}
            rightTopText={<div className="">{ref.reward}</div>}
          />
        ))}
      </List>

      <div className={cn("fixed left-0 right-0 bottom-20 bg-transparent px-4 py-3 flex justify-center gap-3", platform === "web" ? "mx-auto max-w-[480px]" : "w-full")}>
        <button className="flex w-full items-center justify-center gap-1 bg-accent text-white rounded-2xl py-3 font-medium text-lg" type="button">
          <ShareIcon className="h-6 w-6 stroke-white fill-none" />
          Share
        </button>
        <button
          className="relative rounded-xl px-4 text-2xl overflow-hidden group backdrop-blur-md"
          type="button"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "rgba(0, 123, 255, 0.1)" }}
          />
          <span className="relative z-10 flex items-center justify-center">
            <CopyIcon className="h-8 w-8 stroke-accent fill-none" />
          </span>
        </button>
        <button
          className="relative rounded-xl px-4 text-2xl overflow-hidden group backdrop-blur-md"
          type="button"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "rgba(0, 123, 255, 0.1)" }}
          />
          <span className="relative z-10 flex items-center justify-center">
            <ScanBarcodeIcon className="h-8 w-8 stroke-accent fill-none" />
          </span>
        </button>
      </div>
    </>
  );
};

