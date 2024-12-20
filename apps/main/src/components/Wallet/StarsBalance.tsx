import { useNavigate } from "react-router-dom";

import { useTonWallet } from "@arc/sdk";
import { cn } from "@arc/ui/cn";
import { FewStarsIcon } from "@arc/ui/icons/telegram-stars-2";

import { AppRoute } from "@/constants/routes";

interface StarsBalanceProps {
  balance?: number;
}

export const StarsBalance = ({ balance = 0 }: StarsBalanceProps) => {
  const navigate = useNavigate();
  const activeWallet = useTonWallet();

  return (
    <div className="bg-background-secondary mb-8 mt-4 flex items-center justify-between rounded-2xl p-3">
      <div className="flex items-center gap-3">
        <div
          className="rounded-full p-2"
          style={{
            background: "linear-gradient(240deg, #D954AD 0%, #9873FE 50%, #57D1FA 100%)",
          }}
        >
          <FewStarsIcon className="h-8 w-8 fill-white" />
        </div>
        <div className="flex flex-col">
          <span className="text-text font-medium">{balance}</span>
          <span className="text-text-secondary text-subhead">Stars</span>
        </div>
      </div>
      <button
        className={cn(
          "text-headline rounded-xl px-6 py-2 font-medium",
          activeWallet
            ? "bg-accent text-white"
            : "bg-accent-2 text-white",
          "transition-colors",
        )}
        disabled={!activeWallet}
        type="button"
        onClick={() => activeWallet && navigate(AppRoute.buyStars)}
      >
        Buy Stars
      </button>
    </div>
  );
};
