import React from "react";

import { usePopup } from "@telegram-apps/sdk-react";
import { useAtom } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonWallet } from "@arc/sdk";
import { LogoutIcon } from "@arc/ui/icons/logout";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { connectionsAtom } from "@/atoms/tonConnect";

export const ConnectedApps: React.FC = () => {
  const { t } = useTranslation("wallet");
  const [connectedApps, setConnectedApps] = useAtom(connectionsAtom);
  const activeWallet = useTonWallet();
  const popup = usePopup();

  const handleDisconnectApp = (clientSessionId: string) => {
    popup
      .open({
        title: t("SETTINGS.DELETE_CONNECTION"),
        message: t("SETTINGS.DELETE_CONNECTION_MESSAGE"),
        buttons: [
          { id: "disconnect", type: "destructive", text: t("UI.CONFIRM") },
          { id: "cancel", type: "default", text: t("UI.CANCEL") },
        ],
      })
      .then((buttonId) => {
        if (buttonId === "disconnect") {
          if (!activeWallet) throw new Error(t("ERRORS.WALLET_NOT_CONNECTED"));
          setConnectedApps((prevConnections) => ({
            ...prevConnections,
            [activeWallet.address]:
              prevConnections?.[activeWallet.address]?.filter((item) => item.clientSessionId !== clientSessionId) ?? [],
          }));
        }
      });
  };

  if (!activeWallet) throw new Error(t("ERRORS.WALLET_NOT_CONNECTED"));

  return (
    <>
      <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">{t("SETTINGS.CONNECTED_APPS")}</h1>

      <List withGap>
        {connectedApps[activeWallet.address]?.map((app) => (
          <ListItem
            key={app.clientSessionId}
            leftBottomText={<div className="text-caption-2 text-text-secondary">{app.manifest.url}</div>}
            leftIcon={<img alt={app.manifest.name} className="h-12 w-12 rounded-xl" src={app.manifest.iconUrl} />}
            leftTopText={<div className="text-headline">{app.manifest.name}</div>}
            rightIcon={
              <LogoutIcon
                className="stroke-negative fill-none"
                onClick={() => handleDisconnectApp(app.clientSessionId)}
              />
            }
          />
        ))}
      </List>
    </>
  );
};
