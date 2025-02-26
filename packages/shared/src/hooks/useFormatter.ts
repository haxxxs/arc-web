import { useMemo } from "react";

import { useTranslation } from "@arc/i18n";

import {
  formatCurrency,
  formatDate,
  formatFromNano,
  formatRelativeTime,
  formatTime,
  formatTokenValue,
  formatToNano,
} from "@/utils/format";

export const useFormatter = () => {
  const { i18n } = useTranslation();
  const { language } = i18n;

  return useMemo(
    () => ({
      formatCurrency: (price: number | undefined) => formatCurrency(price, language),
      formatTokenValue: (value: number | bigint | undefined) => formatTokenValue(value, language),
      formatFromNano: (value: string | bigint | number | undefined, decimals: number = 9) =>
        formatFromNano(value, decimals),
      formatToNano: (value: string | number | undefined, decimals: number = 9) => formatToNano(value, decimals),
      formatDate: (date: Date | undefined, detailed: boolean = true, options: Intl.DateTimeFormatOptions = {}) =>
        formatDate(date, detailed, options, language),
      formatTime: (date: Date | undefined, options: Intl.DateTimeFormatOptions = {}) =>
        formatTime(date, options, language),
      formatRelativeTime: (date: Date | undefined) => formatRelativeTime(date, language),
    }),
    [language],
  );
};
