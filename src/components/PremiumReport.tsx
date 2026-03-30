import { BusinessResult, BusinessInput } from "@/types/business";
import { generateReport, downloadReportPDF } from "@/lib/api";
import { PremiumReportData } from "@/types/business";
import { motion } from "framer-motion";
import {
  FileText,
  AlertTriangle,
  Compass,
  Download,
  TrendingUp,
  Droplets,
  Weight,
  Building2,
  Cog,
  Users,
} from "lucide-react";
import { useState, useEffect, ReactNode } from "react";
import { useLanguage } from "@/i18n/LanguageContext";

interface Props {
  result: BusinessResult;
  inputData: BusinessInput | null;
}

const sectionVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.15 + i * 0.1,
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

const dimIcons: ReactNode[] = [
  <TrendingUp className="w-4 h-4" />,
  <Droplets className="w-4 h-4" />,
  <Weight className="w-4 h-4" />,
  <Building2 className="w-4 h-4" />,
  <Cog className="w-4 h-4" />,
  <Users className="w-4 h-4" />,
];

export default function PremiumReport({ result, inputData }: Props) {
  const [report, setReport] = useState<PremiumReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t, lang } = useLanguage();

  const loadReport = async () => {
    if (!inputData || loading) return;

    setLoading(true);
    setError(null);

    try {
      const data = await generateReport(inputData,);
      setReport(data);
    } catch (err) {
      console.error("Report generation failed:", err);
      setError(t("reportError"));
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (!inputData || exporting) return;

    setExporting(true);
    setError(null);

    try {
      await downloadReportPDF(inputData,);
    } catch (err) {
      console.error("PDF export failed:", err);
      setError(t("reportError"));
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    if (inputData) {
      loadReport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputData, lang]);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full text-center py-12"
      >
        <span className="text-base md:text-lg text-muted-foreground font-sans tracking-wide">
          {t("generatingReport")}
        </span>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-full text-center py-12"
      >
        <p className="text-sm md:text-base text-destructive font-sans">
          {error}
        </p>
        <button
          type="button"
          onClick={loadReport}
          className="mt-4 text-sm md:text-base text-primary underline font-medium font-sans"
        >
          {t("reportRetry")}
        </button>
      </motion.div>
    );
  }

  if (!report) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full space-y-5"
    >
      {/* Report Header */}
      <motion.div
        custom={0}
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="glass-panel-elevated rounded-2xl p-6 md:p-7 border-t-2 border-t-primary/30"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/15 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 text-primary" />
            </div>

            <div>
              <h3 className="text-xl md:text-2xl font-semibold text-foreground tracking-wide font-sans leading-tight">
                {t("premiumReportTitle")}
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground/70 tracking-wide font-sans mt-1">
                {t("premiumReportSub")}
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary/10 border border-primary/20 text-primary text-sm md:text-base font-medium tracking-wide hover:bg-primary/15 hover:border-primary/30 transition-all disabled:opacity-50 font-sans"
          >
            <Download className="w-4 h-4" />
            {exporting ? t("generatingPDF") : t("exportPDF")}
          </motion.button>
        </div>
      </motion.div>

      {/* Introduction */}
      <motion.div
        custom={1}
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="glass-panel-elevated rounded-2xl p-6 md:p-7"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-md bg-primary/8 flex items-center justify-center text-primary/70">
            <FileText className="w-4 h-4" />
          </div>
          <span className="text-sm md:text-base font-semibold tracking-wide font-sans">
            {t("introduction")}
          </span>
        </div>

        <p className="text-sm md:text-[15px] text-foreground/90 leading-8 whitespace-pre-line font-sans">
          {report.introduction}
        </p>
      </motion.div>

      {/* Dimensional Analyses */}
      {report.dimensions.map((dim, idx) => (
        <motion.div
          key={`${dim.title}-${idx}`}
          custom={idx + 2}
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
          className="glass-panel-elevated rounded-2xl p-6 md:p-7"
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-md bg-primary/8 flex items-center justify-center text-primary/70">
              {dimIcons[idx] ?? <Cog className="w-4 h-4" />}
            </div>
            <span className="text-sm md:text-base font-semibold tracking-wide font-sans">
              {dim.title}
            </span>
          </div>

          <div className="mb-4 pl-4 border-l-2 border-primary/20">
            <p className="text-sm md:text-[15px] text-primary/80 leading-7 italic font-sans">
              “{dim.metaphor}”
            </p>
          </div>

          <p className="text-sm md:text-[15px] text-foreground/90 leading-8 whitespace-pre-line font-sans">
            {dim.body}
          </p>
        </motion.div>
      ))}

      {/* Risk Interpretation */}
      <motion.div
        custom={8}
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="glass-panel-elevated rounded-2xl p-6 md:p-7"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-md bg-primary/8 flex items-center justify-center text-primary/70">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <span className="text-sm md:text-base font-semibold tracking-wide font-sans">
            {t("riskInterpretation")}
          </span>
        </div>

        <p className="text-sm md:text-[15px] text-foreground/90 leading-8 whitespace-pre-line font-sans">
          {report.riskInterpretation}
        </p>
      </motion.div>

      {/* Strategic Direction */}
      <motion.div
        custom={9}
        variants={sectionVariants}
        initial="hidden"
        animate="visible"
        className="glass-panel-elevated rounded-2xl p-6 md:p-7"
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-md bg-primary/8 flex items-center justify-center text-primary/70">
            <Compass className="w-4 h-4" />
          </div>
          <span className="text-sm md:text-base font-semibold tracking-wide font-sans">
            {t("strategicDirection")}
          </span>
        </div>

        <p className="text-sm md:text-[15px] text-foreground/90 leading-8 whitespace-pre-line font-sans">
          {report.strategicDirection}
        </p>
      </motion.div>
    </motion.div>
  );
}