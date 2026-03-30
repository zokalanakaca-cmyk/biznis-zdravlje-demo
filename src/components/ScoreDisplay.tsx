import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { Heart } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { TranslationKey } from "@/i18n/translations";

interface Props {
  score: number;
  status: string;
  statusColor: string;
}

const colorMap: Record<string, string> = {
  "neon-green": "text-accent glow-green",
  "neon-blue": "text-primary glow-blue",
  "neon-yellow": "text-neon-yellow glow-yellow",
  "neon-red": "text-destructive glow-red",
};

const heartColorMap: Record<string, string> = {
  "neon-green": "text-accent",
  "neon-blue": "text-primary",
  "neon-yellow": "text-neon-yellow",
  "neon-red": "text-destructive",
};

const ringColorMap: Record<string, string> = {
  "neon-green": "hsl(160,70%,44%)",
  "neon-blue": "hsl(205,100%,55%)",
  "neon-yellow": "hsl(42,90%,52%)",
  "neon-red": "hsl(0,72%,51%)",
};

const statusKeyMap: Record<string, TranslationKey> = {
  "Systemic Resilience": "statusSystemicResilience",
  "Operational Stability": "statusOperationalStability",
  "Structural Vulnerabilities": "statusStructuralVulnerabilities",
  "Critical Instability": "statusCriticalInstability",
};

const summaryKeyMap: Record<string, TranslationKey> = {
  "Systemic Resilience": "summarySystemicResilience",
  "Operational Stability": "summaryOperationalStability",
  "Structural Vulnerabilities": "summaryStructuralVulnerabilities",
  "Critical Instability": "summaryCriticalInstability",
};

function AnimatedScore({ target }: { target: number }) {
  const motionVal = useMotionValue(0);
  const rounded = useTransform(motionVal, (v) => Math.round(v));
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const controls = animate(motionVal, target, {
      duration: 1.8,
      ease: "easeOut",
    });

    const unsub = rounded.on("change", (v) => {
      if (ref.current) {
        ref.current.textContent = String(v);
      }
    });

    return () => {
      controls.stop();
      unsub();
    };
  }, [target, motionVal, rounded]);

  return <span ref={ref}>0</span>;
}

export default function ScoreDisplay({ score, status, statusColor }: Props) {
  const { t } = useLanguage();

  const heartColor = heartColorMap[statusColor] || "text-primary";
  const scoreColor = colorMap[statusColor] || "text-primary glow-blue";
  const ringColor = ringColorMap[statusColor] || ringColorMap["neon-blue"];

  const bpm = score >= 70 ? 0.9 : score >= 40 ? 0.55 : 0.38;

  const pulseScale =
    score >= 70
      ? [1, 1.08, 1, 1.05, 1]
      : score >= 40
      ? [1, 1.18, 0.96, 1.14, 1]
      : [1, 1.28, 0.9, 1.24, 0.92, 1.2, 1];

  const translatedStatus = t(statusKeyMap[status] ?? "analysisComplete");
  const translatedSummary = t(summaryKeyMap[status] ?? "summaryOperationalStability");

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, type: "spring", damping: 22 }}
      className="glass-panel-elevated rounded-2xl p-6 md:p-8 w-full flex flex-col items-center relative overflow-hidden"
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-44 h-44 md:w-52 md:h-52 rounded-full opacity-[0.06] blur-3xl"
        style={{ background: ringColor }}
      />

      <div className="flex items-center gap-2 mb-5 relative z-10">
        <div className="w-1 h-4 rounded-full bg-primary/40" />
        <span className="text-sm md:text-base font-semibold tracking-wide font-sans">
          {t("vitalityIndex")}
        </span>
      </div>

      <div className="relative mb-5 md:mb-6">
        <svg className="w-36 h-36 md:w-40 md:h-40" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r="56"
            fill="none"
            stroke="hsl(var(--muted) / 0.15)"
            strokeWidth="4"
          />
          <motion.circle
            cx="64"
            cy="64"
            r="56"
            fill="none"
            stroke={ringColor}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 56}`}
            strokeDashoffset={`${2 * Math.PI * 56 * (1 - score / 100)}`}
            initial={{ strokeDashoffset: 2 * Math.PI * 56 }}
            animate={{ strokeDashoffset: 2 * Math.PI * 56 * (1 - score / 100) }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
            transform="rotate(-90 64 64)"
            style={{ filter: `drop-shadow(0 0 6px ${ringColor})` }}
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ scale: pulseScale }}
            transition={{
              duration: bpm,
              repeat: Infinity,
              ease: "easeInOut",
              times:
                score >= 70
                  ? [0, 0.12, 0.3, 0.42, 0.7]
                  : score >= 40
                  ? [0, 0.12, 0.3, 0.42, 0.7]
                  : [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.85],
            }}
          >
            <Heart
              className={`w-11 h-11 md:w-12 md:h-12 ${heartColor} opacity-80`}
              fill="currentColor"
              strokeWidth={0.5}
            />
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
        className="text-center relative z-10"
      >
        <div className="flex items-baseline justify-center gap-1">
          <h2 className={`text-5xl md:text-6xl font-bold tracking-tight font-sans ${scoreColor}`}>
            <AnimatedScore target={score} />
          </h2>
          <span className="text-base md:text-lg text-muted-foreground/70 font-sans">
            /100
          </span>
        </div>

        <div
          className={`text-xs md:text-sm font-semibold tracking-[0.18em] mt-3 font-sans uppercase ${
            colorMap[statusColor] || "text-primary"
          }`}
        >
          {translatedStatus}
        </div>

        <p className="text-sm md:text-[15px] text-muted-foreground/80 mt-3 max-w-[280px] leading-relaxed font-sans">
          {translatedSummary}
        </p>
      </motion.div>
    </motion.div>
  );
}