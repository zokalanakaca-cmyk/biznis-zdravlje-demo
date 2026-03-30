import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect,
} from "react";
import translations, { Lang, TranslationKey } from "./translations";

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey) => string;
  currency: "USD" | "RSD";
  currencySymbol: string;
  locale: string;
  formatCurrency: (value: number) => string;
}

const LANGUAGE_STORAGE_KEY = "app-language";

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function readStoredLanguage(): Lang {
  if (typeof window === "undefined") return "en";

  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return stored === "sr" ? "sr" : "en";
}

export function getCurrentLanguage(): Lang {
  if (typeof window === "undefined") return "en";

  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return stored === "sr" ? "sr" : "en";
}

function getCurrencyByLanguage(lang: Lang): "USD" | "RSD" {
  return lang === "sr" ? "RSD" : "USD";
}

function getCurrencySymbolByLanguage(lang: Lang): string {
  return lang === "sr" ? "din." : "$";
}

function getLocaleByLanguage(lang: Lang): string {
  return lang === "sr" ? "sr-RS" : "en-US";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readStoredLanguage);

  const setLang = useCallback((newLang: Lang) => {
    setLangState(newLang);

    if (typeof window !== "undefined") {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    }
  }, [lang]);

  const t = useCallback(
    (key: TranslationKey) => {
      return translations[lang][key] ?? translations.en[key] ?? key;
    },
    [lang]
  );

  const currency = getCurrencyByLanguage(lang);
  const currencySymbol = getCurrencySymbolByLanguage(lang);
  const locale = getLocaleByLanguage(lang);

  const formatCurrency = useCallback(
    (value: number) => {
      if (lang === "sr") {
        return new Intl.NumberFormat("sr-RS", {
          style: "currency",
          currency: "RSD",
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(value);
      }

      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);
    },
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        t,
        currency,
        currencySymbol,
        locale,
        formatCurrency,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const ctx = useContext(LanguageContext);

  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }

  return ctx;
}