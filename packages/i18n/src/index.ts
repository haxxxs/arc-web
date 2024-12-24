import type bank from "./locale/en/bank.json";
import type catalog from "./locale/en/catalog.json";
import type common from "./locale/en/common.json";
import type market from "./locale/en/market.json";
import type settings from "./locale/en/settings.json";
import type wallet from "./locale/en/wallet.json";

export interface I18nNamespaces {
  bank: typeof bank;
  catalog: typeof catalog;
  common: typeof common;
  market: typeof market;
  settings: typeof settings;
  wallet: typeof wallet;
}

export { default as i18n } from "./i18n";
export { Trans, useTranslation } from "react-i18next";
