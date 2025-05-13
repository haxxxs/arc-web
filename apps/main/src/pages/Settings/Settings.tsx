import React from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useAtomValue } from "jotai";

import { usePlatformFeature } from "@/hooks/platform";
import { LANGUAGES_LIST, Trans, useTranslation } from "@arc/i18n";
import { useNetwork, useTonWallet } from "@arc/sdk";
import { ArrowRightIcon } from "@arc/ui/icons/arrow-right";
import { BankIcon } from "@arc/ui/icons/bank";
import { CloudConnectionIcon } from "@arc/ui/icons/cloud-connection";
import { CoinIcon } from "@arc/ui/icons/coin";
import { Lock1Icon } from "@arc/ui/icons/lock-1";
import { LogoFillIcon } from "@arc/ui/icons/logo-fill";
import { NotificationIcon } from "@arc/ui/icons/notification";
import { ShieldTickIcon } from "@arc/ui/icons/shield-tick";
import { TranslateIcon } from "@arc/ui/icons/translate";
import { PlayIcon } from "@arc/ui/icons/play-icon";
import { List } from "@arc/ui/list";
import { ListItem } from "@arc/ui/list-item";

import { allConnectionsAtom } from "@/atoms/tonConnect";
import { SettingsRoute } from "@/constants/routes";

export const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { network } = useNetwork();
  const lp = usePlatformFeature();
  const { openLink } = lp;
  const { useTelegramData } = usePlatformFeature();
  const telegramData = useTelegramData();
  const activeWallet = useTonWallet();
  const { i18n, t } = useTranslation("wallet");

  const allConnectedApps = useAtomValue(allConnectionsAtom);

  const handleSwitchLanguage = () => {
    navigate(SettingsRoute.walletLanguage);
  };

  const handleComingFeatureClick = () => {
    toast(t("ERRORS.COMING_SOON"), {
      icon: <Lock1Icon className="fill-accent h-5 w-5" />,
    });
  };

  const handleWalletSafetyClick = () => {
    navigate(SettingsRoute.walletSafety);
  };

  const handleAllConnectedAppsClick = () => {
    navigate(SettingsRoute.connectedApps);
  };

  const handleReferralProgramClick = () => {
    navigate(SettingsRoute.referralProgram);
  };

  return (
    <>
      <h1 className="text-title-1 text-text mb-3 mt-4 font-medium">{t("SETTINGS.ACCOUNT")}</h1>
      <ListItem
        leftBottomText="1 level"
        leftIcon={
          <img
            alt={telegramData.initData?.user?.username}
            className="h-[46px] w-[46px] rounded-full"
            src={telegramData.initData?.user?.photoUrl}
          />
        }
        leftTopText={telegramData.initData?.user?.username}
        rightIcon={<ArrowRightIcon className="stroke-text fill-none opacity-35" />}
        onClick={handleComingFeatureClick}
      />
      {/* TODO: i18n */}
      <h1 className="text-title-1 text-text mb-3 mt-8 font-medium">Referral program</h1>
      {/* TODO: API */}
      <ListItem
        leftIcon={
          <div className="flex items-center justify-center rounded-xl bg-background p-2">
            <PlayIcon className="stroke-accent h-6 w-6 fill-none" />
          </div>
        }
        leftTopText="Your Referrals"
        rightIcon={
          <div className="flex items-center justify-center">
            <p className="text-text-secondary mr-2">13</p>
            <ArrowRightIcon className="stroke-text fill-none opacity-35" />
          </div>
        }
        onClick={handleReferralProgramClick}
      />

      <h1 className="text-title-1 text-text mb-3 mt-8 font-medium">{t("SETTINGS.TITLE")}</h1>

      <List withGap>
        {allConnectedApps.length > 0 && (
          <ListItem
            leftIcon={<CloudConnectionIcon className="stroke-accent h-6 w-6 fill-none" />}
            leftTopText={<div className="text-text text-base">{t("SETTINGS.CONNECTED_APPS")}</div>}
            onClick={handleAllConnectedAppsClick}
          />
        )}

        {activeWallet && (
          <ListItem
            leftIcon={<ShieldTickIcon className="stroke-accent h-6 w-6 fill-none" />}
            leftTopText={<div className="text-text text-base">{t("SETTINGS.WALLET_SAFETY")}</div>}
            onClick={handleWalletSafetyClick}
          />
        )}

        <ListItem
          leftIcon={<TranslateIcon className="stroke-accent h-6 w-6 fill-none" />}
          leftTopText={<div className="text-text text-base">{t("SETTINGS.WALLET_LANGUAGE")}</div>}
          rightTopText={
            <div className="text-accent text-base">
              {LANGUAGES_LIST.find(({ lang }) => lang === i18n.language)?.name || "English"}
            </div>
          }
          onClick={handleSwitchLanguage}
        />
        <ListItem
          className="opacity-50"
          leftIcon={<CoinIcon className="stroke-accent h-6 w-6 fill-none" />}
          leftTopText={<div className="text-text text-base">{t("SETTINGS.MAIN_CURRENCY")}</div>}
          rightTopText={<div className="text-accent text-base">USD</div>}
          onClick={handleComingFeatureClick}
        />
        <ListItem
          className="opacity-50"
          leftIcon={<NotificationIcon className="stroke-accent h-6 w-6 fill-none" />}
          leftTopText={<div className="text-text text-base">{t("SETTINGS.NOTIFICATIONS")}</div>}
          rightTopText={<div className="text-accent text-base">{t("SETTINGS.OFF")}</div>}
          onClick={handleComingFeatureClick}
        />

        {/* <ListItem
          className="opacity-50"
          leftIcon={<LogoFillIcon className="fill-accent h-5 w-5" />}
          leftTopText={<div className="text-text text-base">Network</div>}
          rightTopText={<div className="text-accent text-base capitalize">{network}</div>}
          onClick={() => switchNetwork(network === "mainnet" ? "testnet" : "mainnet")}
        /> */}

        <ListItem
          className="py-3.5"
          leftBottomText="(Buy, Staking, TonConnect)"
          leftIcon={<BankIcon className="stroke-accent h-5 w-5 fill-none" />}
          leftTopText={
            <Trans
              components={[<span key="first" className="text-accent" />]}
              i18nKey="SETTINGS.OPEN_BANKING_APP"
              ns="wallet"
            />
          }
          onClick={() => openLink("https://t.me/architec_ton_bot/banking")}
        />
      </List>

      {network === "testnet" && <div className="text-negative p-2 text-base">{t("SETTINGS.TESTNET_WARNING")}</div>}

      <code className="text-caption-1 text-text-secondary mt-auto flex flex-col items-center justify-center">
        <div className="mb-1 mt-4">
          <LogoFillIcon className="fill-accent h-5 w-5" />
        </div>
        <div>Architec.TON </div>
        <div>
          v{__APP_VERSION__} at {__COMMIT_HASH__}
        </div>
      </code>
    </>
  );
};
