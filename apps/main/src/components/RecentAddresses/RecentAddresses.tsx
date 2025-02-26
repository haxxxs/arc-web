import { useAtom } from "jotai";

import { Trans, useTranslation } from "@arc/i18n";
import { trimAddress } from "@arc/sdk";
import { useFormatter } from "@arc/shared/hooks/useFormatter";
import { ArrowCircleUp2Icon } from "@arc/ui/icons/arrow-circle-up-2";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { recentAddressesAtom } from "@/atoms/recentAddresses";

interface RecentAddressesProps {
  onAddressClick: (address: string) => void;
}

export const RecentAddresses: React.FC<RecentAddressesProps> = ({ onAddressClick }) => {
  const { t } = useTranslation("wallet");
  const [recentAddresses, setRecentAddresses] = useAtom(recentAddressesAtom);
  const { formatRelativeTime, formatTokenValue } = useFormatter();

  return (
    <>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-title-2 text-text font-medium">{t("SEND.RECENT")}</h3>
        {recentAddresses.length > 0 && (
          <button
            className="text-headline text-accent font-medium"
            type="button"
            onClick={() => setRecentAddresses([])}
          >
            {t("SEND.CLEAR")}
          </button>
        )}
      </div>

      {recentAddresses.length === 0 ? (
        <div className="text-text-secondary mb-4">{t("SEND.RECENT_EMPTY")}</div>
      ) : (
        <div className="mb-4 w-full">
          <List>
            {recentAddresses.map((addr) => (
              <ListItem
                key={addr.address}
                leftBottomText={
                  <Trans
                    components={{ strong: <strong /> }}
                    i18nKey="SEND.SENT"
                    ns="wallet"
                    values={{
                      amount: formatTokenValue(Number(addr.lastTokenAmount)),
                      symbol: addr.lastTokenSymbol,
                      time: formatRelativeTime(new Date(addr.lastTxDate)),
                    }}
                  />
                }
                leftIcon={
                  <div className="bg-accent relative flex h-11 w-11 items-center justify-center rounded-full">
                    <ArrowCircleUp2Icon className="h-8 w-8 fill-none stroke-white" />
                    <img
                      alt={addr.lastTokenSymbol}
                      className="border-background-secondary absolute -bottom-1 -right-2 h-5 w-5 rounded-full border-2 border-solid"
                      src={addr.lastTokenImage}
                    />
                  </div>
                }
                leftTopText={trimAddress(addr.address, 8, 8)}
                withSeparator
                onClick={() => onAddressClick(addr.address)}
              />
            ))}
          </List>
        </div>
      )}
    </>
  );
};
