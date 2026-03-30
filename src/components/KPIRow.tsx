import { BusinessResult } from "@/types/business";
import { motion } from "framer-motion";
import { TrendingUp, Droplets, Scale, Layers, Zap, Users } from "lucide-react";
import {
  formatPercent,
  formatMultiplier,
} from "@/lib/formatNumber";
import { useLanguage } from "@/i18n/LanguageContext";
import { TranslationKey } from "@/i18n/translations";

interface Props {
  result: BusinessResult;
}

const icons = {
  profitability: TrendingUp,
  liquidity: Droplets,
  leverage: Scale,
  capital: Layers,
  efficiency: Zap,
  workforce: Users,
};

const dimensionLabelKeys: Record<string, TranslationKey> = {
  profitability: "radarProfitability",
  liquidity: "radarLiquidity",
  leverage: "radarLeverage",
  capital: "radarCapital",
  efficiency: "radarEfficiency",
  workforce: "radarWorkforce",
};

function scoreColor(score: number): string {
  if (score >= 70) return "text-accent";
  if (score >= 40) return "text-neon-yellow";
  return "text-destructive";
}

function scoreBg(score: number): string {
  if (score >= 70) return "bg-accent";
  if (score >= 40) return "bg-neon-yellow";
  return "bg-destructive";
}

function scoreBorder(score: number): string {
  if (score >= 70) return "border-accent/15 hover:border-accent/30";
  if (score >= 40) return "border-neon-yellow/15 hover:border-neon-yellow/30";
  return "border-destructive/15 hover:border-destructive/30";
}

function scoreGlow(score: number): string {
  if (score >= 70) return "group-hover:shadow-[0_0_20px_hsl(160_70%_44%/0.06)]";
  if (score >= 40) return "group-hover:shadow-[0_0_20px_hsl(42_90%_52%/0.06)]";
  return "group-hover:shadow-[0_0_20px_hsl(0_72%_51%/0.06)]";
}

export default function KPIRow({ result }: Props) {
  const { t, lang, currencySymbol } = useLanguage();

  const formatCompactCurrencyByLang = (value: number) => {
    const abs = Math.abs(value);
    const sign = value < 0 ? "-" : "";

    if (lang === "sr") {
      if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)} mil. RSD`;
      if (abs >= 1_000) return `${sign}${(abs / 1_000).toFixed(0)} hilj. RSD`;
      return `${sign}${abs.toFixed(0)} RSD`;
    }

    if (abs >= 1_000_000) return `${sign}${currencySymbol}${(abs / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${sign}${currencySymbol}${(abs / 1_000).toFixed(0)}K`;
    return `${sign}${currencySymbol}${abs.toFixed(0)}`;
  };

  const formatGenericNumberByLang = (value: number) => {
    return value.toLocaleString(lang === "sr" ? "sr-RS" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-5 rounded-full bg-primary/40" />
        <span className="text-sm md:text-base font-semibold tracking-wide font-sans">
          {t("keyIndicators")}
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
        {result.dimensions.map((dim, i) => {
          const Icon = icons[dim.key];
          const translatedLabelKey = dimensionLabelKeys[dim.key];
          const translatedLabel = translatedLabelKey ? t(translatedLabelKey) : dim.label;

          return (
            <motion.div
              key={dim.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.07, duration: 0.45 }}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
              className={`kpi-card border ${scoreBorder(dim.score)} ${scoreGlow(dim.score)} group cursor-default transition-all duration-300 rounded-2xl p-4 md:p-5`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-8 h-8 rounded-lg bg-muted/30 flex items-center justify-center group-hover:bg-muted/50 transition-colors">
                  <Icon className="w-4 h-4 text-muted-foreground/70 group-hover:text-primary/80 transition-colors" />
                </div>

                <span
                  className={`text-xl md:text-2xl font-bold ${scoreColor(dim.score)} transition-all font-sans`}
                >
                  {dim.score}
                </span>
              </div>

              <div className="text-xs md:text-sm font-semibold text-foreground/95 mb-1.5 font-sans leading-snug">
                {translatedLabel}
              </div>

              <div className="text-xs md:text-sm text-muted-foreground/80 font-sans">
                {dim.ratioFormat === "percent"
                  ? formatPercent(dim.ratioValue)
                  : dim.ratioFormat === "times"
                  ? formatMultiplier(dim.ratioValue)
                  : dim.key === "workforce"
                  ? formatCompactCurrencyByLang(dim.ratioValue)
                  : formatGenericNumberByLang(dim.ratioValue)}
              </div>

              <div className="w-full h-1.5 rounded-full bg-muted/30 mt-4 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${dim.score}%` }}
                  transition={{
                    delay: 0.5 + i * 0.07,
                    duration: 0.8,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`h-full rounded-full ${scoreBg(dim.score)} opacity-60`}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}