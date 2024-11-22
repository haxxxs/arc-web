import React from "react";

interface OrderStatusActionProps {
  onCancel: () => void;
  isCancelable: boolean;
  isLocked: boolean;
  isDisabled: boolean;
  timerData: string[];
}

export const OrderStatusAction: React.FC<OrderStatusActionProps> = ({
  onCancel,
  isCancelable,
  isLocked,
  isDisabled,
  timerData,
}) => {
  if (!isCancelable) {
    return null;
  }

  return (
    <>
      {isCancelable && !isLocked ? (
        <button
          className="bg-accent w-20 rounded-2xl px-3 py-0.5 text-white disabled:opacity-50"
          onClick={onCancel}
          disabled={isDisabled}
        >
          Cancel
        </button>
      ) : (
        <div className="bg-accent w-20 rounded-2xl px-3 py-0.5 text-center text-white">
          {isLocked ? `${timerData[0]}:${String(timerData[1]).padStart(2, "0")}` : "Ready"}
        </div>
      )}
    </>
  );
};
