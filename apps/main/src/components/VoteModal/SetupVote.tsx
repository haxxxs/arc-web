import toast from "react-hot-toast";

import { Trans, useTranslation } from "@arc/i18n";
import { cn } from "@arc/ui/cn";
import { AddIcon } from "@arc/ui/icons/add";
import { ArrowDropdownIcon } from "@arc/ui/icons/arrow-dropdown";
import { MinusIcon } from "@arc/ui/icons/minus";

import { TokenAmountInput } from "@/pages/Send/EnterAmount";

export const SetupVote = ({
  appTitle,
  amount,
  arcBalance,
  onChangeAmount,
  onMinusClick,
  onPlusClick,
}: {
  appTitle: string;
  amount: string;
  arcBalance: number;
  onChangeAmount: (value: string) => void;
  onMinusClick: () => void;
  onPlusClick: () => void;
}) => {
  const { t } = useTranslation("catalog");

  return (
    <>
      <h1 className="text-title-1 text-text mb-2.5 font-medium">{t("VOTE.VOTE_FOR_PROJECT")}</h1>

      <div className="text-text-secondary mb-6 flex flex-col text-center text-base">
        <span>
          <Trans
            components={[
              <br key="0" />,
              <br key="1" />,
              <br key="2" />,
              <br key="3" />,
              <span key="4" className="text-accent font-medium" />,
            ]}
            i18nKey="VOTE.SETUP_VOTE"
            ns="catalog"
            values={{ appTitle }}
          />
        </span>
      </div>

      <div className="flex items-stretch gap-4">
        <div className="bg-background-secondary flex grow items-center justify-between rounded-2xl p-2">
          <button
            className="bg-background-secondary rounded-lg border border-black/5 p-2 disabled:opacity-30 dark:border-white/5"
            disabled={Number(amount) <= 0}
            type="button"
            onClick={onMinusClick}
          >
            <MinusIcon className="fill-text" />
          </button>
          <TokenAmountInput
            className={cn("bg-background-secondary text-text m-2 max-w-[4ch] text-center text-base outline-none", {
              "text-negative placeholder:text-negative": arcBalance < Number(amount) || arcBalance === 0,
            })}
            decimals={0} // only integer values
            disableStyle
            value={amount}
            onChange={(value) => onChangeAmount(value)}
          />
          <button
            className="bg-background-secondary rounded-lg border border-black/5 p-2 dark:border-white/5"
            type="button"
            onClick={onPlusClick}
          >
            <AddIcon className="stroke-text" />
          </button>
        </div>

        <button
          className="bg-background-secondary text-text flex min-w-32 grow items-center justify-between gap-2 rounded-2xl p-2 opacity-25"
          type="button"
          onClick={() => toast(t("VOTE.CATEGORIES_COMING_SOON"), { id: "categories-coming" })}
        >
          <span className="grow text-center text-base">Overall</span>
          <ArrowDropdownIcon className="stroke-text h-[42px] w-[42px] rounded-lg border border-black/5 p-3 dark:border-white/5" />
        </button>
      </div>
    </>
  );
};
