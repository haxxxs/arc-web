import type { MarketModeType, MarketOrderDTO } from "./types";

import { Box } from "@/primitives/box";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";

import { AssetIcon } from "./components/asset-icon";
import { OrderAssetSection } from "./components/order-asset-section";
import { MarketMode } from "./types";

interface OrderPageProps {
  translate: (key: string, options?: any) => string;
  textData?: any;
  order: MarketOrderDTO;
  mode: MarketModeType;
  formatTokenValue: (value: number | bigint | undefined) => string;
}

export const OrderPage: React.FC<OrderPageProps> = ({ translate, textData, order, mode, formatTokenValue }) => {
  return (
    <>
      <OrderAssetSection title={textData?.fromTitle} isFromAsset={mode === MarketMode.SELL}>
        <Box className="flex grow items-center gap-3 px-4 py-3">
          <AssetIcon
            className="h-12 w-12 rounded-full"
            image={order.fromAsset.meta?.image}
            imageData={order.fromAsset.meta?.imageData}
          />
          <div className="text-title-2 grow text-nowrap">{order?.fromAsset?.meta?.symbol}</div>
          <div>{formatTokenValue(order?.fromValue)}</div>
        </Box>
      </OrderAssetSection>
      <OrderAssetSection title={textData?.toTitle} isFromAsset={mode === MarketMode.BUY}>
        <Box className="flex grow items-center gap-3 px-4 py-3">
          <AssetIcon
            className="h-12 w-12 rounded-full"
            image={order.toAsset.meta?.image}
            imageData={order.toAsset.meta?.imageData}
          />
          <div className="text-title-2 grow text-nowrap">{order?.toAsset?.meta?.symbol}</div>
          <div>{formatTokenValue(order?.toValue)}</div>
        </Box>
      </OrderAssetSection>
      <Section title={translate("MARKET.ORDER_CONFIRM.INFO")}>
        <List>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div className="grow">{translate("MARKET.ORDER.USERNAME")}</div>
            <div className="font-medium">{order?.userUsername}</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div className="grow">{translate("MARKET.ORDER.TOTAL_TRADES")}</div>
            <div className="font-medium">{order?.userTotalOrders}</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div className="grow">{translate("MARKET.ORDER.COMMISSION")}</div>
            <div className="font-medium">0.02 TON</div>
          </div>
          <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3 text-base">
            <div className="grow">{translate("MARKET.ORDER.GAS")}</div>
            <div className="font-medium">~ 0.3 TON</div>
          </div>
        </List>
      </Section>
    </>
  );
};
