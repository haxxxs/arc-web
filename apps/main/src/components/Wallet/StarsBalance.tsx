import { useNavigate } from "react-router-dom";
import { StarsIcon } from "@arc/ui/icons/telegram-stars";
import { cn } from "@arc/ui/cn";
import { AppRoute } from "@/constants/routes";

interface StarsBalanceProps {
  balance?: number;
}

export const StarsBalance = ({ balance = 0 }: StarsBalanceProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center mb-8 mt-4 justify-between bg-background-secondary rounded-2xl p-3">
      <div className="flex items-center gap-3">
        <div 
          className="rounded-full p-2"
          style={{
            background: 'linear-gradient(210deg, #D954AD 0%, #9873FE 50%, #57D1FA 100%)'
          }}
        >
          <StarsIcon className="w-8 h-8" />
        </div>
        <div className="flex flex-col">
          <span className="text-text font-medium">{balance}</span>
          <span className="text-text-secondary text-subhead">Stars</span>
        </div>
      </div>
      <button
        className={cn(
          "bg-accent text-white px-6 text-headline py-2 rounded-xl font-medium",
          "hover:bg-accent/90 transition-colors"
        )}
        type="button"
        onClick={() => navigate(AppRoute.buyStars)}
      >
        Buy Stars
      </button>
    </div>
  );
};
