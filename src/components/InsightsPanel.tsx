import { BusinessResult, BusinessInput, WorkforceDiagnosis } from "@/types/business";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Crosshair,
  Lock,
  Users,
  ChevronRight,
} from "lucide-react";
import { formatPercent } from "@/lib/formatNumber";
import { useState } from "react";
import PremiumReport from "./PremiumReport";
import { useLanguage } from "@/i18n/LanguageContext";

interface Props {
  result: BusinessResult;
  inputData: BusinessInput | null;
}

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.6 + i * 0.1,
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

const diagnosisKeyMap: Record<WorkforceDiagnosis, string> = {
  optimal: "diagnosisOptimal",
  lean_efficient: "diagnosisLeanEfficient",
  overstaffed: "diagnosisOverstaffed",
  understaffed: "diagnosisUnderstaffed",
  cost_heavy: "diagnosisCostHeavy",
  low_output: "diagnosisLowOutput",
};

export default function InsightsPanel({ result, inputData }: Props) {
  const wf = result.workforce;
  const [reportUnlocked, setReportUnlocked] = useState(false);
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

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5, duration: 0.5 }}
      className="w-full space-y-5"
    >
      <motion.div
        custom={0}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="glass-panel-elevated rounded-2xl p-6 md:p-7"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1 h-5 rounded-full bg-primary/50" />
          <span className="text-sm md:text-base font-semibold tracking-wide font-sans">
            {t("executiveSummary")}
          </span>
        </div>

        <p className="text-sm md:text-[15px] text-foreground/90 leading-relaxed font-sans">
          {result.insights.executiveSummary}
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          custom={1}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          whileHover={{ y: -2, transition: { duration: 0.2 } }}
          className="glass-panel-elevated rounded-2xl p-5 md:p-6 border-l-2 border-l-accent/30 group cursor-default hover:border-l-accent/50 transition-all duration-300"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-md bg-accent/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-accent/80" />
            </div>
            <span className="text-xs md:text-sm font-semibold tracking-[0.12em] text-accent/75 font-sans uppercase">
              {t("coreStrength")}
            </span>
          </div>

          <p className="text-sm md:text-base font-semibold text-foreground mb-2 font-sans">
            {result.insights.strength.dimension}
          </p>

          <p className="text-xs md:text-sm text-muted-foreground/90 leading-relaxed font-sans">
            {result.insights.strength.text}
          </p>
        </motion.div>

        <motion.div
          custom={2}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          whileHover={{ y: -2, transition: { duration: 0.2 } }}
          className="glass-panel-elevated rounded-2xl p-5 md:p-6 border-l-2 border-l-destructive/30 group cursor-default hover:border-l-destructive/50 transition-all duration-300"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-md bg-destructive/10 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-destructive/80" />
            </div>
            <span className="text-xs md:text-sm font-semibold tracking-[0.12em] text-destructive/75 font-sans uppercase">
              {t("primaryRisk")}
            </span>
          </div>

          <p className="text-sm md:text-base font-semibold text-foreground mb-2 font-sans">
            {result.insights.weakness.dimension}
          </p>

          <p className="text-xs md:text-sm text-muted-foreground/90 leading-relaxed font-sans">
            {result.insights.weakness.text}
          </p>
        </motion.div>

        <motion.div
          custom={3}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          whileHover={{ y: -2, transition: { duration: 0.2 } }}
          className="glass-panel-elevated rounded-2xl p-5 md:p-6 border-l-2 border-l-primary/30 group cursor-default hover:border-l-primary/50 transition-all duration-300"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center">
              <Crosshair className="w-4 h-4 text-primary/80" />
            </div>
            <span className="text-xs md:text-sm font-semibold tracking-[0.12em] text-primary/75 font-sans uppercase">
              {t("recommendedAction")}
            </span>
          </div>

          <p className="text-xs md:text-sm text-foreground/90 leading-relaxed font-sans">
            {result.insights.nextStep}
          </p>
        </motion.div>
      </div>

      <motion.div
        custom={4}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="glass-panel-elevated rounded-2xl p-6 md:p-7"
      >
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-md bg-secondary/10 flex items-center justify-center">
            <Users className="w-4 h-4 text-secondary/70" />
          </div>
          <span className="text-sm md:text-base font-semibold tracking-wide font-sans">
            {t("workforceIntelligence")}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
          {[
            {
              label: t("revenuePerFTE"),
              value: formatCompactCurrencyByLang(wf.revenuePerEmployee),
            },
            {
              label: t("profitPerFTE"),
              value: formatCompactCurrencyByLang(wf.profitPerEmployee),
            },
            {
              label: t("costPerFTE"),
              value: formatCompactCurrencyByLang(wf.costPerEmployee),
            },
            {
              label: t("laborRatio"),
              value: formatPercent(wf.laborCostRatio),
            },
          ].map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.0 + i * 0.08 }}
              className="text-center py-4 px-3 rounded-xl bg-muted/20 border border-border/20"
            >
              <div className="text-base md:text-lg font-semibold text-foreground font-sans">
                {kpi.value}
              </div>
              <div className="text-xs md:text-sm text-muted-foreground/80 mt-1 tracking-wide font-sans">
                {kpi.label}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="border-t border-border/20 pt-4">
          <p className="text-sm md:text-[15px] text-foreground/85 leading-relaxed font-sans">
            {t(diagnosisKeyMap[wf.diagnosis] as never)}
          </p>
        </div>
      </motion.div>

      {!reportUnlocked ? (
        <motion.div
          custom={5}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          whileHover={{ scale: 1.005, transition: { duration: 0.2 } }}
          onClick={() => setReportUnlocked(true)}
          className="glass-panel rounded-xl p-4 md:p-5 flex items-center justify-between group cursor-pointer hover:border-primary/20 transition-all duration-300"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/5 border border-primary/10 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              <Lock className="w-4 h-4 text-primary/40 group-hover:text-primary/60 transition-colors" />
            </div>

            <div>
              <p className="text-sm md:text-[15px] font-medium text-muted-foreground/80 group-hover:text-foreground/90 transition-colors font-sans">
                {t("unlockReport")}
              </p>
              <p className="text-xs md:text-sm text-muted-foreground/60 mt-1 font-sans">
                {t("unlockReportSub")}
              </p>
            </div>
          </div>

          <ChevronRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary/50 group-hover:translate-x-0.5 transition-all shrink-0" />
        </motion.div>
      ) : (
        <PremiumReport result={result} inputData={inputData} />
      )}
    </motion.div>
  );
}