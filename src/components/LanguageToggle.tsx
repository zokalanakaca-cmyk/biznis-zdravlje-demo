import { useLanguage } from "@/i18n/LanguageContext";
import { motion } from "framer-motion";

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-border/40 overflow-hidden">
      {(["en", "sr"] as const).map((l) => (
        <motion.button
          key={l}
          onClick={() => setLang(l)}
          whileTap={{ scale: 0.95 }}
          className={`px-2.5 py-1 text-[10px] font-display font-semibold tracking-wider transition-all duration-200 ${
            lang === l
              ? "bg-primary/15 text-primary border-primary/20"
              : "text-muted-foreground/50 hover:text-foreground/70"
          }`}
        >
          {l.toUpperCase()}
        </motion.button>
      ))}
    </div>
  );
}
