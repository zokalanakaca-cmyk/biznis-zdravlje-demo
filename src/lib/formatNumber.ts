/**
 * Financial number formatting utilities
 * Podržava EN/SR prikaz i USD/RSD valutu.
 */

import type { Lang } from "@/i18n/translations";

type FormatLang = Lang;

interface CurrencyOptions {
  decimals?: number;
  lang?: FormatLang;
  currency?: "USD" | "RSD";
  prefix?: string;
}

function getLocale(lang: FormatLang = "en"): string {
  return lang === "sr" ? "sr-RS" : "en-US";
}

function getCurrency(lang: FormatLang = "en"): "USD" | "RSD" {
  return lang === "sr" ? "RSD" : "USD";
}

function getCurrencyPrefix(
  lang: FormatLang = "en",
  currency?: "USD" | "RSD",
  customPrefix?: string
): string {
  if (customPrefix) return customPrefix;

  const activeCurrency = currency ?? getCurrency(lang);
  return activeCurrency === "RSD" ? "RSD " : "$";
}

function getCompactSuffixes(lang: FormatLang = "en") {
  if (lang === "sr") {
    return {
      thousand: " hilj.",
      million: " mil.",
      billion: " mlrd.",
      trillion: " bil.",
    };
  }

  return {
    thousand: "K",
    million: "M",
    billion: "B",
    trillion: "T",
  };
}

/**
 * Format a currency value.
 * EN: $1,000,000.00
 * SR: RSD 1.000.000,00
 */
export function formatCurrency(
  value: number,
  options?: CurrencyOptions
): string {
  const {
    decimals = 2,
    lang = "en",
    currency,
    prefix,
  } = options || {};

  const locale = getLocale(lang);
  const finalPrefix = getCurrencyPrefix(lang, currency, prefix);

  const formatted = value.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return `${finalPrefix}${formatted}`;
}

/**
 * Format a plain number.
 * EN: 1,234.56
 * SR: 1.234,56
 */
export function formatNumber(
  value: number,
  decimals = 0,
  lang: FormatLang = "en"
): string {
  return value.toLocaleString(getLocale(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format a percentage value.
 * EN: 12.5%
 * SR: 12,5%
 */
export function formatPercent(
  value: number,
  decimals = 1,
  lang: FormatLang = "en"
): string {
  return `${(value * 100).toLocaleString(getLocale(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

/**
 * Format as a multiplier.
 * EN: 2.50x
 * SR: 2,50x
 */
export function formatMultiplier(
  value: number,
  decimals = 2,
  lang: FormatLang = "en"
): string {
  return `${value.toLocaleString(getLocale(lang), {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}x`;
}

/**
 * Format large currency values with compact suffix.
 * EN: $1.2M
 * SR: RSD 1,2 mil.
 */
export function formatCompactCurrency(
  value: number,
  lang: FormatLang = "en",
  currency?: "USD" | "RSD"
): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  const locale = getLocale(lang);
  const prefix = getCurrencyPrefix(lang, currency);
  const suffixes = getCompactSuffixes(lang);

  if (abs >= 1_000_000_000_000) {
    return `${sign}${prefix}${(abs / 1_000_000_000_000).toLocaleString(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })}${suffixes.trillion}`;
  }

  if (abs >= 1_000_000_000) {
    return `${sign}${prefix}${(abs / 1_000_000_000).toLocaleString(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })}${suffixes.billion}`;
  }

  if (abs >= 1_000_000) {
    return `${sign}${prefix}${(abs / 1_000_000).toLocaleString(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })}${suffixes.million}`;
  }

  if (abs >= 1_000) {
    return `${sign}${prefix}${(abs / 1_000).toLocaleString(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}${suffixes.thousand}`;
  }

  return `${sign}${prefix}${abs.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

/**
 * Get compact suffix label for a raw number (no currency symbol).
 * Used as hint badge next to inputs.
 */
export function compactSuffix(
  value: number,
  lang: FormatLang = "en"
): string {
  const abs = Math.abs(value);
  const locale = getLocale(lang);
  const suffixes = getCompactSuffixes(lang);

  if (abs >= 1_000_000_000_000) {
    return `${(abs / 1_000_000_000_000).toLocaleString(locale, {
      maximumFractionDigits: 2,
    })}${suffixes.trillion}`;
  }

  if (abs >= 1_000_000_000) {
    return `${(abs / 1_000_000_000).toLocaleString(locale, {
      maximumFractionDigits: 2,
    })}${suffixes.billion}`;
  }

  if (abs >= 1_000_000) {
    return `${(abs / 1_000_000).toLocaleString(locale, {
      maximumFractionDigits: 2,
    })}${suffixes.million}`;
  }

  if (abs >= 1_000) {
    return `${(abs / 1_000).toLocaleString(locale, {
      maximumFractionDigits: 1,
    })}${suffixes.thousand}`;
  }

  return "";
}

/**
 * Live-format an input string as the user types.
 * SR: dots as thousand separators, comma as decimal
 * EN: commas as thousand separators, dot as decimal
 */
export function formatInputValue(
  raw: string,
  lang: FormatLang = "sr"
): string {
  const decimalSeparator = lang === "sr" ? "," : ".";
  const thousandSeparator = lang === "sr" ? "." : ",";

  const allowedRegex =
    lang === "sr" ? /[^\d,]/g : /[^\d.]/g;

  let cleaned = raw.replace(allowedRegex, "");
  if (!cleaned) return "";

  const parts = cleaned.split(decimalSeparator);
  const integerPart = parts[0];
  const decimalPart = parts.length > 1 ? parts.slice(1).join("") : null;

  const trimmedInt = integerPart.replace(/^0+(\d)/, "$1") || "0";

  const thousandRegex =
    lang === "sr"
      ? /\B(?=(\d{3})+(?!\d))/g
      : /\B(?=(\d{3})+(?!\d))/g;

  const withSeparators = trimmedInt.replace(thousandRegex, thousandSeparator);

  if (decimalPart !== null) {
    return `${withSeparators}${decimalSeparator}${decimalPart.slice(0, 2)}`;
  }

  return withSeparators;
}

/**
 * Parse a localized formatted string back to a number.
 * SR: "1.000.000,50" -> 1000000.5
 * EN: "1,000,000.50" -> 1000000.5
 */
export function parseFormattedNumber(
  formatted: string,
  lang: FormatLang = "sr"
): number {
  if (!formatted) return 0;

  const normalized =
    lang === "sr"
      ? formatted.replace(/\./g, "").replace(",", ".")
      : formatted.replace(/,/g, "");

  return parseFloat(normalized) || 0;
}