import type { MarketModeType, MarketOrderDTO } from "./types";

import { Box } from "@/primitives/box";
import { List } from "@/primitives/list";
import { Section } from "@/primitives/section";

import { AssetIcon } from "./components/asset-icon";
import { OrderAssetSection } from "./components/order-asset-section";
import { MarketMode } from "./types";

interface OrderPageProps {
  translate: (key: string, options?: Record<string, unknown>) => string;
  textData: { fromTitle?: string; toTitle?: string };
  order: MarketOrderDTO;
  mode: MarketModeType;
  formatTokenValue: (value: number | bigint | undefined) => string;
}

export const OrderPage: React.FC<OrderPageProps> = ({ translate, textData, order, mode, formatTokenValue }) => (
  <>
    <OrderAssetSection isFromAsset={mode === MarketMode.SELL} title={textData?.fromTitle}>
      <Box className="text-title-2 my-0 flex grow items-center gap-3 px-4 py-[13px] font-medium">
        <AssetIcon
          className="h-[46px] w-[46px] rounded-full"
          image={order.fromAsset.meta?.image}
          imageData={order.fromAsset.meta?.imageData}
        />
        <div className="grow text-nowrap">{order?.fromAsset?.meta?.symbol}</div>
        <div>{formatTokenValue(order?.fromValue)}</div>
      </Box>
    </OrderAssetSection>
    <OrderAssetSection isFromAsset={mode === MarketMode.BUY} title={textData?.toTitle}>
      <Box className="text-title-2 my-0 flex grow items-center gap-3 px-4 py-[13px] font-medium">
        <AssetIcon
          className="h-[46px] w-[46px] rounded-full"
          image={order.toAsset.meta?.image}
          imageData={order.toAsset.meta?.imageData}
        />
        <div className="grow text-nowrap">{order?.toAsset?.meta?.symbol}</div>
        <div>{formatTokenValue(order?.toValue)}</div>
      </Box>
    </OrderAssetSection>
    <Section title={translate("MARKET.ORDER_CONFIRM.INFO")}>
      <List className="text-base">
        <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
          <div className="grow">{translate("MARKET.ORDER.USERNAME")}</div>
          <div className="font-medium">{order?.userUsername}</div>
        </div>
        <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
          <div className="grow">{translate("MARKET.ORDER.TOTAL_TRADES")}</div>
          <div className="font-medium">{order?.userTotalOrders}</div>
        </div>
        <div className="flex w-full items-center justify-between border-b border-black/5 px-4 py-3">
          <div className="grow">{translate("MARKET.ORDER.COMMISSION")}</div>
          <div className="font-medium">0.02 TON</div>
        </div>
        <div className="flex w-full items-center justify-between px-4 py-3">
          <div className="grow">{translate("MARKET.ORDER.GAS")}</div>
          <div className="font-medium">~ 0.3 TON</div>
        </div>
      </List>
    </Section>
  </>
);
