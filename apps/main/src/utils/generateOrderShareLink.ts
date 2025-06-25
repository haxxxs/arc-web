import { usePlatformFeature } from "@/hooks/platform";

export const useOrderShareLink = () => {
  const platform = usePlatformFeature();
  const platformData = platform.usePlatformData();

  const generateOrderLink = (orderId: string): string => {
    if (platformData.platform === "tma") {
      return `https://t.me/architec_ton_bot/wallet?startapp=order=${orderId}`;
    } else {
      return `${window.location.origin}/market/orders/${orderId}`;
    }
  };

  return { generateOrderLink };
};
