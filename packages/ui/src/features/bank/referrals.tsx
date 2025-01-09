import { Trans, useTranslation } from "@arc/i18n";

import { BankIcon } from "@/assets/icons/bank";
import { CopyIcon } from "@/assets/icons/copy";
import { Profile2User } from "@/assets/icons/profile-2user";
import { BankReferralCounter } from "@/features/bank/components/bank-referal-counter";
import { TileBlock } from "@/features/bank/components/tile-block";

interface BankReferralProps {
  reward: string;
  referralsCount: string;
  referralsPurchaseCount: string;
  refLink: string;

  onCopy: () => void;
}

export const Referrals = ({ reward, referralsCount, referralsPurchaseCount, refLink, onCopy }: BankReferralProps) => {
  const { t } = useTranslation("bank");

  return (
    <>
      <h1 className="text-title-1 mb-3 mt-1 flex font-medium">{t("REFERRALS")}</h1>
      <div className="grid w-full grid-rows-[auto_12rem] gap-3">
        <TileBlock className="flex flex-col" title={t("EARNING_PROGRAM")}>
          <div className="flex flex-col">
            <div className="mb-2 mt-4 text-base font-medium leading-4">
              <Trans
                components={{ span: <span className="text-accent" /> }}
                i18nKey="EARNING_PROGRAM_DESCRIPTION"
                ns="bank"
              />
            </div>

            <div className="text-text-secondary flex text-base leading-4">{t("EARNING_PROGRAM_DESCRIPTION_2")}</div>
          </div>
          <div className="grid w-full grid-cols-[1.75fr,0.25fr] items-center pt-3">
            <div className="bg-background text-text-secondary mr-4 truncate rounded-xl p-3.5">{refLink}</div>
            <button
              className="bg-accent flex h-12 w-12 items-center justify-center rounded-xl p-4"
              type="button"
              onClick={onCopy}
            >
              <CopyIcon bold className="h-5 w-5 fill-none stroke-white" />
            </button>
          </div>
        </TileBlock>
        <div className="grid grid-cols-2 gap-3">
          <TileBlock title={t("YOUR_REWARD")}>
            <BankReferralCounter count={reward} icon={<BankIcon className="h-8 w-8 fill-none stroke-white" />} />
          </TileBlock>

          <TileBlock className="flex flex-col" title={t("REFERRAL")}>
            <BankReferralCounter count={referralsCount} icon={<Profile2User />} />
            <div className="text-subhead mt-auto flex flex-col">
              <div className="font-medium">{t("BOUGHT_A_BANK")}</div>
              <div className="flex flex-row">
                <div className="text-accent mr-1">{referralsPurchaseCount}</div>
                <div className="text-text-secondary">{t("PERSONS")}</div>
              </div>
            </div>
          </TileBlock>
        </div>
      </div>
    </>
  );
};
