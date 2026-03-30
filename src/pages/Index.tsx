import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BusinessInput, BusinessResult } from "@/types/business";
import { analyzeBusinessHealth } from "@/lib/api";
import InputForm from "@/components/InputForm";
import ScoreDisplay from "@/components/ScoreDisplay";
import ECGLine from "@/components/ECGLine";
import RadarChart from "@/components/RadarChart";
import InsightsPanel from "@/components/InsightsPanel";
import KPIRow from "@/components/KPIRow";
import AmbientParticles from "@/components/AmbientParticles";
import LanguageToggle from "@/components/LanguageToggle";
import { Activity, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";

export default function Index() {
  const [result, setResult] = useState<BusinessResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastInput, setLastInput] = useState<BusinessInput | null>(null);
  const { t } = useLanguage();

  const handleSubmit = async (data: BusinessInput) => {
    setLoading(true);
    setLastInput(data);
    try {
      const analysisResult = await analyzeBusinessHealth(data);
      setResult(analysisResult);
    } catch (err) {
      console.error("Analysis failed:", err);
      toast.error(t("analysisFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <AmbientParticles />

      <div className="pointer-events-none fixed inset-0 z-[1]">
        <div
          className="absolute inset-0 opacity-[0.004]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
        <motion.div
          animate={{ opacity: [0.012, 0.025, 0.012], scale: [1, 1.05, 1] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-300px] left-1/2 -translate-x-1/2 w-[1200px] h-[700px] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse, hsl(var(--primary)), transparent 70%)",
          }}
        />
        <motion.div
          animate={{ opacity: [0.008, 0.018, 0.008], scale: [1, 1.08, 1] }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 3,
          }}
          className="absolute bottom-[-150px] right-[-150px] w-[600px] h-[600px] rounded-full"
          style={{
            background:
              "radial-gradient(ellipse, hsl(var(--secondary)), transparent 70%)",
          }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 py-6 md:py-8 max-w-7xl">
        <motion.nav
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-between mb-10 md:mb-14"
        >
          <div className="flex items-center gap-5">
            <motion.div
              whileHover={{ scale: 1.06 }}
              animate={{
                boxShadow: [
                  "0 0 0px hsl(215 65% 55% / 0)",
                  "0 0 30px hsl(215 85% 60% / 0.35)",
                  "0 0 0px hsl(215 65% 55% / 0)",
                ],
                scale: [1, 1.03, 1],
              }}
              transition={{
                duration: 3.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative w-32 h-32 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center backdrop-blur-md overflow-hidden"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.18),transparent_65%)]" />
              <div className="absolute inset-[10px] rounded-[20px] border border-white/10" />
              <Activity className="relative z-10 w-20 h-20 text-primary drop-shadow-[0_0_28px_rgba(59,130,246,0.75)]" />
            </motion.div>

            <div>
              <span className="font-display text-2xl text-foreground">
                {t("brandName")}
              </span>
              <div className="text-xs text-muted-foreground/70 tracking-[0.22em] font-mono mt-1">
                {t("brandSub")}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <LanguageToggle />
            <div className="flex items-center gap-2 text-muted-foreground/50">
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="w-1.5 h-1.5 rounded-full bg-accent"
              />
              <span className="text-[10px] font-mono tracking-wider hidden sm:inline">
                {t("systemActive")}
              </span>
            </div>
          </div>
        </motion.nav>

        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="input"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.4 }}
            >
              <div className="text-center mb-12 md:mb-16 max-w-2xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.7 }}
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1, duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/15 bg-primary/5 mb-6"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="w-1.5 h-1.5 rounded-full bg-primary"
                    />
                    <span className="text-[10px] font-medium text-primary/70 tracking-wider">
                      {t("heroBadge")}
                    </span>
                  </motion.div>

                  <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-foreground mb-4 leading-[1.1]">
                    {t("heroTitle1")}
                    <br />
                    <motion.span
                      className="text-primary inline-block italic"
                      animate={{ opacity: [0.85, 1, 0.85] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    >
                      {t("heroTitle2")}
                    </motion.span>
                  </h1>

                  <p className="text-sm md:text-base text-muted-foreground/80 leading-relaxed mt-4 max-w-lg mx-auto">
                    {t("heroSubtitle")}
                    <br className="hidden sm:inline" />
                    {t("heroSubtitle2")}
                  </p>
                </motion.div>
              </div>

              <InputForm onSubmit={handleSubmit} loading={loading} />
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex justify-between items-center"
              >
                <motion.button
                  onClick={() => setResult(null)}
                  whileHover={{ x: -3 }}
                  className="text-xs text-muted-foreground/60 hover:text-primary transition-colors font-medium flex items-center gap-2 group"
                >
                  <ArrowLeft className="w-3.5 h-3.5 group-hover:text-primary transition-colors" />
                  {t("newAnalysis")}
                </motion.button>

                <div className="flex items-center gap-2">
                  <motion.div
                    animate={{ opacity: [0.3, 0.9, 0.3], scale: [0.9, 1.1, 0.9] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                    className="w-1 h-1 rounded-full bg-accent"
                  />
                  <span className="text-[10px] font-mono text-muted-foreground/40 tracking-wider">
                    {t("diagnosticReport")}
                  </span>
                </div>
              </motion.div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-4 flex flex-col gap-4">
                  <ScoreDisplay
                    score={result.totalScore}
                    status={result.status}
                    statusColor={result.statusColor}
                  />
                  <ECGLine
                    score={result.totalScore}
                    statusColor={result.statusColor}
                  />
                </div>

                <div className="lg:col-span-8">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="glass-panel-elevated rounded-2xl p-5 h-full flex flex-col"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-1 h-4 rounded-full bg-primary/50" />
                      <span className="section-label">
                        {t("dimensionalAnalysis")}
                      </span>
                    </div>

                    <div className="flex-1 flex items-center justify-center min-h-[380px]">
                      <RadarChart scores={result.scores} />
                    </div>
                  </motion.div>
                </div>
              </div>

              <KPIRow result={result} />
              <InsightsPanel result={result} inputData={lastInput} />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            >
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <span className="text-sm text-muted-foreground font-mono tracking-wider">
                  {t("loadingAnalyzing")}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-14 md:mt-20 pb-6 flex items-center justify-between text-[10px] text-muted-foreground/40 font-mono"
        >
          <span>{t("footerLeft")}</span>
          <span>{t("footerRight")}</span>
        </motion.footer>
      </div>
    </div>
  );
}
