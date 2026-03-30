import { useMemo, useState } from "react";
import { BusinessInput, Industry } from "@/types/business";
import { motion } from "framer-motion";
import { Zap, ChevronDown, RotateCcw, Loader2 } from "lucide-react";
import {
  formatInputValue,
  parseFormattedNumber,
  compactSuffix,
} from "@/lib/formatNumber";
import { useLanguage } from "@/i18n/LanguageContext";
import { TranslationKey } from "@/i18n/translations";

interface Props {
  onSubmit: (data: BusinessInput) => void;
  loading?: boolean;
}

type FieldDef = {
  key: keyof Omit<BusinessInput, "industry">;
  labelKey: TranslationKey;
  placeholder: string;
  isCurrency?: boolean;
};

const industryKeys: { value: Industry; labelKey: TranslationKey }[] = [
  { value: "services", labelKey: "industryServices" },
  { value: "trade", labelKey: "industryTrade" },
  { value: "production", labelKey: "industryProduction" },
  { value: "technology", labelKey: "industryTechnology" },
  { value: "other", labelKey: "industryOther" },
];

const defaultValues: BusinessInput = {
  industry: "services",
  revenue: 5000000,
  expenses: 3800000,
  cash: 500000,
  receivables: 300000,
  liabilities: 1200000,
  shortTermLiabilities: 600000,
  equity: 800000,
  totalAssets: 2000000,
  inventory: 200000,
  employees: 50,
};

export default function InputForm({ onSubmit, loading = false }: Props) {
  const { t, currencySymbol, lang } = useLanguage();

  const sections: { titleKey: TranslationKey; fields: FieldDef[] }[] = useMemo(
    () => [
      {
        titleKey: "sectionRevenue",
        fields: [
          {
            key: "revenue",
            labelKey: "fieldRevenue",
            placeholder: "5.000.000",
            isCurrency: true,
          },
          {
            key: "expenses",
            labelKey: "fieldExpenses",
            placeholder: "3.800.000",
            isCurrency: true,
          },
        ],
      },
      {
        titleKey: "sectionWorkingCapital",
        fields: [
          {
            key: "cash",
            labelKey: "fieldCash",
            placeholder: "500.000",
            isCurrency: true,
          },
          {
            key: "receivables",
            labelKey: "fieldReceivables",
            placeholder: "300.000",
            isCurrency: true,
          },
          {
            key: "inventory",
            labelKey: "fieldInventory",
            placeholder: "200.000",
            isCurrency: true,
          },
        ],
      },
      {
        titleKey: "sectionBalanceSheet",
        fields: [
          {
            key: "totalAssets",
            labelKey: "fieldTotalAssets",
            placeholder: "2.000.000",
            isCurrency: true,
          },
          {
            key: "liabilities",
            labelKey: "fieldLiabilities",
            placeholder: "1.200.000",
            isCurrency: true,
          },
          {
            key: "shortTermLiabilities",
            labelKey: "fieldShortTermLiabilities",
            placeholder: "600.000",
            isCurrency: true,
          },
          {
            key: "equity",
            labelKey: "fieldEquity",
            placeholder: "800.000",
            isCurrency: true,
          },
        ],
      },
      {
        titleKey: "sectionTeam",
        fields: [
          {
            key: "employees",
            labelKey: "fieldEmployees",
            placeholder: "50",
            isCurrency: false,
          },
        ],
      },
    ],
    []
  );

  const allFields = useMemo(() => sections.flatMap((s) => s.fields), [sections]);

  const [industry, setIndustry] = useState<Industry>("services");
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(allFields.map((f) => [f.key, ""]))
  );
  const [isDemo, setIsDemo] = useState(false);

  const submitForm = () => {
    if (loading) return;

    const data: Record<string, unknown> = { industry };

    for (const f of allFields) {
      data[f.key] = parseFormattedNumber(values[f.key]);
    }

    onSubmit(data as unknown as BusinessInput);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitForm();
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    fieldIndex: number
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();

      if (fieldIndex === allFields.length - 1) {
        submitForm();
      } else {
        const nextInput = document.querySelector<HTMLInputElement>(
          `[data-field-index="${fieldIndex + 1}"]`
        );
        nextInput?.focus();
      }
    }
  };

  const loadDemo = () => {
    setIndustry(defaultValues.industry);

    setValues(
      Object.fromEntries(
        allFields.map((f) => [
          f.key,
          formatInputValue(String(defaultValues[f.key])),
        ])
      )
    );

    setIsDemo(true);
    onSubmit(defaultValues);
  };

  const clearForm = () => {
    setIndustry("services");
    setValues(Object.fromEntries(allFields.map((f) => [f.key, ""])));
    setIsDemo(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="w-full max-w-3xl mx-auto"
    >
      <div className="glass-panel-elevated rounded-2xl p-6 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-7">
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 rounded-full bg-primary/50" />
            <span className="text-sm md:text-base font-semibold tracking-wide font-sans">
              {t("formTitle")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isDemo && (
              <button
                type="button"
                onClick={clearForm}
                className="flex items-center gap-1.5 text-xs md:text-sm font-medium tracking-wide text-muted-foreground/70 hover:text-foreground transition-colors border border-border/40 hover:border-border/80 rounded-lg px-3 py-2 font-sans"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t("reset")}
              </button>
            )}

            <button
              type="button"
              onClick={loadDemo}
              disabled={loading}
              className="flex items-center gap-1.5 text-xs md:text-sm font-medium tracking-wide text-primary/70 hover:text-primary transition-colors border border-primary/15 hover:border-primary/30 rounded-lg px-3 py-2 disabled:opacity-50 font-sans"
            >
              <Zap className="w-3.5 h-3.5" />
              {t("demo")}
            </button>
          </div>
        </div>

        {t("usageHint") && (
          <div className="mb-6 p-4 rounded-xl border border-border/30 bg-muted/20">
            <p className="text-sm md:text-[15px] text-muted-foreground/90 leading-relaxed whitespace-pre-line font-sans">
              {t("usageHint")}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Industry */}
          <div className="mb-7">
            <label className="block text-xs md:text-sm text-muted-foreground/90 mb-2 font-medium tracking-wide font-sans">
              {t("industry")}
            </label>

            <div className="relative w-full sm:w-64">
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value as Industry)}
                className="w-full appearance-none bg-input/60 border border-border/60 rounded-lg px-3 py-3 text-sm md:text-base text-foreground font-sans focus:outline-none focus:ring-1 focus:ring-primary/25 focus:border-primary/25 transition-all cursor-pointer"
              >
                {industryKeys.map((ind) => (
                  <option key={ind.value} value={ind.value}>
                    {t(ind.labelKey)}
                  </option>
                ))}
              </select>

              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 pointer-events-none" />
            </div>
          </div>

          {/* Sections */}
          <div className="space-y-6">
            {sections.map((section, si) => (
              <motion.div
                key={section.titleKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + si * 0.08 }}
              >
                <div className="text-xs md:text-sm font-semibold text-muted-foreground/85 mb-3 tracking-wide uppercase font-sans">
                  {t(section.titleKey)}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {section.fields.map((f) => {
                    const parsed = parseFormattedNumber(values[f.key]);
                    const suffix = f.isCurrency ? compactSuffix(parsed) : "";
                    const fieldIndex = allFields.findIndex((af) => af.key === f.key);

                    return (
                      <div key={f.key}>
                        <label className="block text-xs md:text-sm text-muted-foreground/90 mb-1.5 font-medium font-sans">
                          {t(f.labelKey)}
                        </label>

                        <div className="relative">
                          {f.isCurrency && (
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground/75 font-medium font-sans">
                              {currencySymbol}
                            </span>
                          )}

                          <input
                            type="text"
                            inputMode="numeric"
                            lang={lang}
                            data-field-index={fieldIndex}
                            placeholder={f.placeholder}
                            value={values[f.key]}
                            onChange={(e) =>
                              setValues((v) => ({
                                ...v,
                                [f.key]: formatInputValue(e.target.value),
                              }))
                            }
                            onKeyDown={(e) => handleKeyDown(e, fieldIndex)}
                            className={`w-full bg-input/60 border border-border/60 rounded-lg ${
                              f.isCurrency ? "pl-12" : "pl-3"
                            } ${
                              suffix ? "pr-14" : "pr-3"
                            } py-3 text-sm md:text-base text-foreground font-sans placeholder:text-muted-foreground/45 focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary/30 transition-all hover:border-border/80`}
                          />

                          {suffix && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs md:text-sm font-semibold text-primary/70 pointer-events-none font-sans">
                              {suffix}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.005 }}
            whileTap={{ scale: 0.995 }}
            className="mt-8 w-full bg-primary/10 border border-primary/20 text-primary font-semibold text-sm md:text-base tracking-wide py-4 rounded-xl hover:bg-primary/15 hover:border-primary/35 transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 font-sans"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("analyzing")}
              </>
            ) : (
              t("runDiagnostic")
            )}
          </motion.button>
        </form>
      </div>
    </motion.div>
  );
}