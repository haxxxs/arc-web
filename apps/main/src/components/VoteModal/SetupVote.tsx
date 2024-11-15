import toast from "react-hot-toast";

import { cn } from "@arc/ui/cn";
import { AddIcon } from "@arc/ui/icons/add";
import { ArrowDropdownIcon } from "@arc/ui/icons/arrow-dropdown";
import { MinusIcon } from "@arc/ui/icons/minus2";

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
}) => (
  <>
    <h1 className="text-title-1 text-text mb-2.5 font-medium">Vote for Projects</h1>

    <div className="text-text-secondary mb-6 flex flex-col text-center text-base">
      <span>
        Vote for your favorite projects and <br /> promote them in our internal ranking. Votes <br /> act as donations
        for the project team 💸
        <br />
        <br />
        You want to vote for the <br /> <span className="text-accent font-medium">{appTitle}</span> project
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
        onClick={() => toast("Categories coming soon", { id: "categories-coming" })}
      >
        <span className="grow text-center text-base">Overall</span>
        <ArrowDropdownIcon className="stroke-text h-[42px] w-[42px] rounded-lg border border-black/5 p-3 dark:border-white/5" />
      </button>
    </div>
  </>
);
