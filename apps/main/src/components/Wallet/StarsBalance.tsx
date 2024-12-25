import { memo } from "react";
import { useNavigate } from "react-router-dom";

import { useTonWallet } from "@arc/sdk";
import { FewStarsIcon } from "@arc/ui/icons/telegram-stars-2";
import { ListItem } from "@arc/ui/list-item";

import { AppRoute } from "@/constants/routes";

interface StarsBalanceProps {
  balance?: number;
}

export const StarsBalance = memo(({ balance = 0 }: StarsBalanceProps) => {
  const navigate = useNavigate();
  const activeWallet = useTonWallet();

  return (
    <ListItem
      className="mb-8 mt-4"
      leftBottomText="Stars"
      leftIcon={
        <div
          className="rounded-full p-2"
          style={{
            background: "linear-gradient(220deg, #D954AD 0%, #9873FE 50%, #57D1FA 100%)",
          }}
        >
          <FewStarsIcon className="h-8 w-8 fill-white" />
        </div>
      }
      leftTopText={balance.toString()}
      rightIcon={
        <button
          className={`text-headline rounded-xl px-6 py-2 font-medium ${
            activeWallet ? "bg-accent text-white" : "bg-accent-2 text-white"
          } transition-colors`}
          disabled={!activeWallet}
          type="button"
        >
          Buy Stars
        </button>
      }
      onClick={() => {
        if (activeWallet) {
          navigate(AppRoute.buyStars);
        }
      }}
    />
  );
});

StarsBalance.displayName = "StarsBalance";
