// ====================================================================
// Client-side fallback calculation engine
// Used when the backend API is unreachable
// ====================================================================

import {
  BusinessInput,
  BusinessResult,
  DimensionScores,
  DimensionDetail,
  WorkforceIntelligence,
  WorkforceDiagnosis,
  StrategicInsight,
  Industry,
} from "@/types/business";

type Lang = "sr" | "en";

const clamp = (v: number, min = 0, max = 100) =>
  Math.max(min, Math.min(max, v));

function safe(numerator: number, denominator: number, fallback = 0): number {
  return denominator > 0 ? numerator / denominator : fallback;
}

const industryBenchmarks: Record<
  Industry,
  {
    margin: number;
    currentRatio: number;
    debtRatio: number;
    assetTurnover: number;
    revenuePerEmployee: number;
  }
> = {
  services: {
    margin: 0.15,
    currentRatio: 1.5,
    debtRatio: 0.45,
    assetTurnover: 1.5,
    revenuePerEmployee: 150000,
  },
  trade: {
    margin: 0.05,
    currentRatio: 1.3,
    debtRatio: 0.55,
    assetTurnover: 2.5,
    revenuePerEmployee: 200000,
  },
  production: {
    margin: 0.08,
    currentRatio: 1.4,
    debtRatio: 0.5,
    assetTurnover: 1.2,
    revenuePerEmployee: 180000,
  },
  technology: {
    margin: 0.2,
    currentRatio: 2.0,
    debtRatio: 0.35,
    assetTurnover: 1.0,
    revenuePerEmployee: 250000,
  },
  other: {
    margin: 0.1,
    currentRatio: 1.5,
    debtRatio: 0.5,
    assetTurnover: 1.5,
    revenuePerEmployee: 160000,
  },
};

const translations = {
  en: {
    dimensions: {
      profitability: "Profitability",
      liquidity: "Liquidity",
      leverage: "Leverage",
      capital: "Capital Structure",
      efficiency: "Asset Efficiency",
      workforce: "Workforce Intelligence",
    },
    ratioLabels: {
      profitability: "Net Margin",
      liquidity: "Current Ratio",
      leverage: "Debt-to-Assets",
      capital: "Equity Ratio",
      efficiency: "Asset Turnover",
      workforce: "Revenue per Employee",
    },
    statuses: {
      high: "Systemic Resilience",
      midHigh: "Operational Stability",
      midLow: "Structural Vulnerabilities",
      low: "Critical Instability",
    },
    summaryStates: {
      high: "systemic resilience — well-positioned for growth",
      midHigh:
        "operational stability — fundamentals are sound, with room for targeted strengthening",
      midLow:
        "structural vulnerabilities — material weaknesses threaten sustainability",
      low: "critical instability — near-term viability concerns across multiple dimensions",
    },
    misc: {
      industryAvg: "Industry avg",
      healthyRange: "Healthy range",
      overallScore: "Overall score",
      indicating: "indicating",
      strongest: "Strongest",
      weakest: "Weakest",
      employee: "employee",
    },
  },
  sr: {
    dimensions: {
      profitability: "Profitabilnost",
      liquidity: "Likvidnost",
      leverage: "Zaduženost",
      capital: "Struktura kapitala",
      efficiency: "Efikasnost aktive",
      workforce: "Analiza radne snage",
    },
    ratioLabels: {
      profitability: "Neto marža",
      liquidity: "Tekući odnos",
      leverage: "Dug prema imovini",
      capital: "Udeo kapitala",
      efficiency: "Obrt aktive",
      workforce: "Prihod po zaposlenom",
    },
    statuses: {
      high: "Systemic Resilience",
      midHigh: "Operational Stability",
      midLow: "Structural Vulnerabilities",
      low: "Critical Instability",
    },
    summaryStates: {
      high: "sistemsku otpornost — osnova poslovanja podržava dalji rast",
      midHigh:
        "operativnu stabilnost — osnove su zdrave, ali pojedine oblasti zahtevaju jačanje",
      midLow:
        "strukturalne ranjivosti — slabosti ugrožavaju održivost poslovanja",
      low: "kritičnu nestabilnost — kratkoročna održivost je ugrožena u više ključnih dimenzija",
    },
    misc: {
      industryAvg: "Prosek grane",
      healthyRange: "Zdrav raspon",
      overallScore: "Ukupan skor",
      indicating: "što ukazuje na",
      strongest: "Najjača dimenzija",
      weakest: "Najslabija dimenzija",
      employee: "zaposlenom",
    },
  },
} as const;

function t(lang: Lang) {
  return translations[lang];
}

function formatPercentValue(n: number, lang: Lang): string {
  return (n * 100).toLocaleString(lang === "sr" ? "sr-RS" : "en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

function formatRatioValue(n: number, lang: Lang): string {
  return n.toLocaleString(lang === "sr" ? "sr-RS" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatK(n: number, lang: Lang): string {
  const locale = lang === "sr" ? "sr-RS" : "en-US";

  if (lang === "sr") {
    return `${(n / 1000).toLocaleString(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })} hilj. RSD`;
  }

  return `$${(n / 1000).toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}K`;
}

function scoreProfitability(margin: number): number {
  const normalized = (margin + 0.1) / 0.3;
  return clamp(Math.round(normalized * 100));
}

function scoreLiquidity(currentRatio: number): number {
  if (currentRatio <= 0) return 0;
  if (currentRatio <= 1.0) return Math.round(currentRatio * 50);
  if (currentRatio <= 2.0) return Math.round(50 + (currentRatio - 1.0) * 35);
  if (currentRatio <= 3.0) return Math.round(85 + (currentRatio - 2.0) * 15);
  return 100;
}

function scoreLeverage(debtRatio: number): number {
  if (debtRatio <= 0) return 100;
  if (debtRatio >= 1) return 0;
  return clamp(Math.round(100 * (1 - debtRatio) * (1 - debtRatio * 0.3)));
}

function scoreCapital(equityRatio: number): number {
  if (equityRatio <= 0) return 0;
  if (equityRatio >= 0.7) return clamp(Math.round(90 + equityRatio * 14));
  return clamp(Math.round(equityRatio * 135));
}

function scoreEfficiency(assetTurnover: number): number {
  if (assetTurnover <= 0) return 0;
  if (assetTurnover <= 1.0) return Math.round(assetTurnover * 50);
  if (assetTurnover <= 2.0) return Math.round(50 + (assetTurnover - 1.0) * 30);
  if (assetTurnover <= 3.0) return Math.round(80 + (assetTurnover - 2.0) * 20);
  return 100;
}

function scoreWorkforce(
  profitPerEmp: number,
  revenuePerEmp: number,
  costEfficiency: number,
  industry: Industry
): number {
  const bench = industryBenchmarks[industry];
  const profitThreshold = bench.revenuePerEmployee * bench.margin;
  const profitSub = clamp(
    Math.round(safe(profitPerEmp, profitThreshold) * 50),
    0,
    50
  );
  const revSub = clamp(
    Math.round(safe(revenuePerEmp, bench.revenuePerEmployee) * 30),
    0,
    30
  );
  const effSub = clamp(Math.round((1 - costEfficiency) * 50), 0, 20);
  return clamp(profitSub + revSub + effSub);
}

function diagnoseWorkforce(
  profitPerEmp: number,
  revenuePerEmp: number,
  costEfficiency: number,
  industry: Industry
): WorkforceDiagnosis {
  const bench = industryBenchmarks[industry];

  if (revenuePerEmp > bench.revenuePerEmployee * 1.3 && costEfficiency < 0.7) {
    return "lean_efficient";
  }

  if (
    revenuePerEmp > bench.revenuePerEmployee * 0.8 &&
    costEfficiency < 0.85 &&
    profitPerEmp > 0
  ) {
    return "optimal";
  }

  if (revenuePerEmp < bench.revenuePerEmployee * 0.5) {
    return "overstaffed";
  }

  if (costEfficiency > 0.95) {
    return "cost_heavy";
  }

  if (revenuePerEmp > bench.revenuePerEmployee * 1.5 && costEfficiency > 0.8) {
    return "understaffed";
  }

  return "low_output";
}

function getDimensionMeta(
  lang: Lang
): Record<
  keyof DimensionScores,
  {
    label: string;
    weight: number;
    ratioLabel: string;
    ratioFormat: "percent" | "ratio" | "times";
  }
> {
  const tr = t(lang);

  return {
    profitability: {
      label: tr.dimensions.profitability,
      weight: 0.25,
      ratioLabel: tr.ratioLabels.profitability,
      ratioFormat: "percent",
    },
    liquidity: {
      label: tr.dimensions.liquidity,
      weight: 0.2,
      ratioLabel: tr.ratioLabels.liquidity,
      ratioFormat: "ratio",
    },
    leverage: {
      label: tr.dimensions.leverage,
      weight: 0.15,
      ratioLabel: tr.ratioLabels.leverage,
      ratioFormat: "percent",
    },
    capital: {
      label: tr.dimensions.capital,
      weight: 0.1,
      ratioLabel: tr.ratioLabels.capital,
      ratioFormat: "percent",
    },
    efficiency: {
      label: tr.dimensions.efficiency,
      weight: 0.15,
      ratioLabel: tr.ratioLabels.efficiency,
      ratioFormat: "times",
    },
    workforce: {
      label: tr.dimensions.workforce,
      weight: 0.15,
      ratioLabel: tr.ratioLabels.workforce,
      ratioFormat: "ratio",
    },
  };
}

interface InterpretContext {
  profitMargin: number;
  currentRatio: number;
  debtRatio: number;
  equityRatio: number;
  assetTurnover: number;
  revenuePerEmployee: number;
  profitPerEmployee: number;
  laborCostRatio: number;
  industry: Industry;
  lang: Lang;
}

function interpretDimension(
  key: keyof DimensionScores,
  score: number,
  ctx: InterpretContext
): { benchmark: string; interpretation: string } {
  const bench = industryBenchmarks[ctx.industry];
  const tr = t(ctx.lang);

  switch (key) {
    case "profitability": {
      const margin = ctx.profitMargin;
      const benchMargin = bench.margin;
      const gap = margin - benchMargin;
      const absGap = Math.abs(gap);

      if (ctx.lang === "sr") {
        if (score >= 70) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
              benchMargin,
              ctx.lang
            )}%`,
            interpretation: `Neto marža iznosi ${formatPercentValue(
              margin,
              ctx.lang
            )}%, što je za ${formatPercentValue(
              absGap,
              ctx.lang
            )} procentnih poena iznad proseka grane. Profitabilnost je stabilna i ukazuje na dobru kontrolu troškova.`,
          };
        }
        if (score >= 40) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
              benchMargin,
              ctx.lang
            )}%`,
            interpretation: `Neto marža iznosi ${formatPercentValue(
              margin,
              ctx.lang
            )}% i kreće se oko proseka grane. Poslovanje ostvaruje dobit, ali je profitabilnost osetljiva na promene prihoda i troškova.`,
          };
        }
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
            benchMargin,
            ctx.lang
          )}%`,
          interpretation: `Neto marža iznosi ${formatPercentValue(
            margin,
            ctx.lang
          )}% i nalazi se ispod proseka grane. Potrebna je detaljna revizija troškova i korekcija cenovne politike.`,
        };
      }

      if (score >= 70) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
            benchMargin,
            ctx.lang
          )}%`,
          interpretation: `Net margin is ${formatPercentValue(
            margin,
            ctx.lang
          )}%, which is ${formatPercentValue(
            absGap,
            ctx.lang
          )} percentage points above the industry average.`,
        };
      }
      if (score >= 40) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
            benchMargin,
            ctx.lang
          )}%`,
          interpretation: `Net margin is ${formatPercentValue(
            margin,
            ctx.lang
          )}% and is near the industry benchmark.`,
        };
      }
      return {
        benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
          benchMargin,
          ctx.lang
        )}%`,
        interpretation: `Net margin is ${formatPercentValue(
          margin,
          ctx.lang
        )}%, which is below the industry norm.`,
      };
    }

    case "liquidity": {
      const cr = ctx.currentRatio;
      const benchCR = bench.currentRatio;

      if (ctx.lang === "sr") {
        if (score >= 70) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
              benchCR,
              ctx.lang
            )}x`,
            interpretation: `Tekući odnos iznosi ${formatRatioValue(
              cr,
              ctx.lang
            )}x i obezbeđuje stabilnu kratkoročnu likvidnost.`,
          };
        }
        if (score >= 40) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
              benchCR,
              ctx.lang
            )}x`,
            interpretation: `Tekući odnos iznosi ${formatRatioValue(
              cr,
              ctx.lang
            )}x. Kratkoročne obaveze su pokrivene, ali je zaštitni prostor ograničen.`,
          };
        }
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
            benchCR,
            ctx.lang
          )}x`,
          interpretation: `Tekući odnos iznosi ${formatRatioValue(
            cr,
            ctx.lang
          )}x i ukazuje na slabiju kratkoročnu likvidnost.`,
        };
      }

      if (score >= 70) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
            benchCR,
            ctx.lang
          )}x`,
          interpretation: `Current ratio is ${formatRatioValue(
            cr,
            ctx.lang
          )}x — robust short-term financial flexibility.`,
        };
      }
      if (score >= 40) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
            benchCR,
            ctx.lang
          )}x`,
          interpretation: `Current ratio is ${formatRatioValue(
            cr,
            ctx.lang
          )}x. Obligations are covered but with limited cushion.`,
        };
      }
      return {
        benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
          benchCR,
          ctx.lang
        )}x`,
        interpretation: `Current ratio is ${formatRatioValue(
          cr,
          ctx.lang
        )}x — short-term liabilities exceed or nearly match liquid assets.`,
      };
    }

    case "leverage": {
      const dr = ctx.debtRatio;
      const benchDR = bench.debtRatio;

      if (ctx.lang === "sr") {
        if (score >= 70) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
              benchDR,
              ctx.lang
            )}%`,
            interpretation: `Odnos duga prema imovini iznosi ${formatPercentValue(
              dr,
              ctx.lang
            )}% i nalazi se ispod proseka grane. Zaduženost je pod kontrolom.`,
          };
        }
        if (score >= 40) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
              benchDR,
              ctx.lang
            )}%`,
            interpretation: `Odnos duga prema imovini iznosi ${formatPercentValue(
              dr,
              ctx.lang
            )}% i približava se gornjoj granici održive zaduženosti.`,
          };
        }
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
            benchDR,
            ctx.lang
          )}%`,
          interpretation: `Odnos duga prema imovini iznosi ${formatPercentValue(
            dr,
            ctx.lang
          )}% i značajno je iznad uobičajenog nivoa u grani.`,
        };
      }

      if (score >= 70) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
            benchDR,
            ctx.lang
          )}%`,
          interpretation: `Debt-to-assets ratio is ${formatPercentValue(
            dr,
            ctx.lang
          )}%, well below industry average.`,
        };
      }
      if (score >= 40) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
            benchDR,
            ctx.lang
          )}%`,
          interpretation: `Debt-to-assets ratio is ${formatPercentValue(
            dr,
            ctx.lang
          )}%, approaching the upper range.`,
        };
      }
      return {
        benchmark: `${tr.misc.industryAvg}: ${formatPercentValue(
          benchDR,
          ctx.lang
        )}%`,
        interpretation: `Debt-to-assets ratio is ${formatPercentValue(
          dr,
          ctx.lang
        )}% — significantly above industry norms.`,
      };
    }

    case "capital": {
      const er = ctx.equityRatio;

      if (ctx.lang === "sr") {
        if (score >= 70) {
          return {
            benchmark: `${tr.misc.healthyRange}: 40–60%`,
            interpretation: `Udeo kapitala iznosi ${formatPercentValue(
              er,
              ctx.lang
            )}% i ukazuje na stabilnu finansijsku osnovu.`,
          };
        }
        if (score >= 40) {
          return {
            benchmark: `${tr.misc.healthyRange}: 40–60%`,
            interpretation: `Udeo kapitala iznosi ${formatPercentValue(
              er,
              ctx.lang
            )}% i pokazuje mešovitu strukturu finansiranja.`,
          };
        }
        return {
          benchmark: `${tr.misc.healthyRange}: 40–60%`,
          interpretation: `Udeo kapitala iznosi samo ${formatPercentValue(
            er,
            ctx.lang
          )}%. Poslovanje je izrazito oslonjeno na spoljne izvore finansiranja.`,
        };
      }

      if (score >= 70) {
        return {
          benchmark: `${tr.misc.healthyRange}: 40–60%`,
          interpretation: `Equity ratio is ${formatPercentValue(
            er,
            ctx.lang
          )}% — primarily self-financed.`,
        };
      }
      if (score >= 40) {
        return {
          benchmark: `${tr.misc.healthyRange}: 40–60%`,
          interpretation: `Equity ratio is ${formatPercentValue(
            er,
            ctx.lang
          )}% — mixed capital base.`,
        };
      }
      return {
        benchmark: `${tr.misc.healthyRange}: 40–60%`,
        interpretation: `Equity ratio is only ${formatPercentValue(
          er,
          ctx.lang
        )}%. Heavily dependent on external capital.`,
      };
    }

    case "efficiency": {
      const at = ctx.assetTurnover;
      const benchAT = bench.assetTurnover;

      if (ctx.lang === "sr") {
        if (score >= 70) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
              benchAT,
              ctx.lang
            )}x`,
            interpretation: `Obrt aktive iznosi ${formatRatioValue(
              at,
              ctx.lang
            )}x i pokazuje efikasno korišćenje resursa.`,
          };
        }
        if (score >= 40) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
              benchAT,
              ctx.lang
            )}x`,
            interpretation: `Obrt aktive iznosi ${formatRatioValue(
              at,
              ctx.lang
            )}x i nalazi se ispod proseka grane.`,
          };
        }
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
            benchAT,
            ctx.lang
          )}x`,
          interpretation: `Obrt aktive iznosi ${formatRatioValue(
            at,
            ctx.lang
          )}x i ukazuje na neefikasno korišćenje kapitala.`,
        };
      }

      if (score >= 70) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
            benchAT,
            ctx.lang
          )}x`,
          interpretation: `Asset turnover is ${formatRatioValue(
            at,
            ctx.lang
          )}x — effective capital deployment.`,
        };
      }
      if (score >= 40) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
            benchAT,
            ctx.lang
          )}x`,
          interpretation: `Asset turnover is ${formatRatioValue(
            at,
            ctx.lang
          )}x, below the ${formatRatioValue(benchAT, ctx.lang)}x industry average.`,
        };
      }
      return {
        benchmark: `${tr.misc.industryAvg}: ${formatRatioValue(
          benchAT,
          ctx.lang
        )}x`,
        interpretation: `Asset turnover is ${formatRatioValue(
          at,
          ctx.lang
        )}x — significant capital underperformance.`,
      };
    }

    case "workforce": {
      const revPerEmp = ctx.revenuePerEmployee;
      const benchRev = bench.revenuePerEmployee;
      const profitPerEmp = ctx.profitPerEmployee;

      if (ctx.lang === "sr") {
        if (score >= 70) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatK(
              benchRev,
              ctx.lang
            )}/${tr.misc.employee}`,
            interpretation: `Prihod po zaposlenom iznosi ${formatK(
              revPerEmp,
              ctx.lang
            )}, uz dobit od ${formatK(profitPerEmp, ctx.lang)} po osobi.`,
          };
        }
        if (score >= 40) {
          return {
            benchmark: `${tr.misc.industryAvg}: ${formatK(
              benchRev,
              ctx.lang
            )}/${tr.misc.employee}`,
            interpretation: `Prihod po zaposlenom iznosi ${formatK(
              revPerEmp,
              ctx.lang
            )}. Učinak po zaposlenom je zadovoljavajući, ali nije konkurentan.`,
          };
        }
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatK(
            benchRev,
            ctx.lang
          )}/${tr.misc.employee}`,
          interpretation: `Prihod po zaposlenom iznosi ${formatK(
            revPerEmp,
            ctx.lang
          )} i znatno je ispod standarda grane.`,
        };
      }

      if (score >= 70) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatK(
            benchRev,
            ctx.lang
          )}/${tr.misc.employee}`,
          interpretation: `Revenue per employee is ${formatK(
            revPerEmp,
            ctx.lang
          )}, generating ${formatK(profitPerEmp, ctx.lang)} in profit per person.`,
        };
      }
      if (score >= 40) {
        return {
          benchmark: `${tr.misc.industryAvg}: ${formatK(
            benchRev,
            ctx.lang
          )}/${tr.misc.employee}`,
          interpretation: `Revenue per employee is ${formatK(
            revPerEmp,
            ctx.lang
          )}. Output per person is adequate but not competitive.`,
        };
      }
      return {
        benchmark: `${tr.misc.industryAvg}: ${formatK(
          benchRev,
          ctx.lang
        )}/${tr.misc.employee}`,
        interpretation: `Revenue per employee is ${formatK(
          revPerEmp,
          ctx.lang
        )} — well below the industry standard.`,
      };
    }
  }
}

function strengthText(
  key: keyof DimensionScores,
  ctx: InterpretContext
): string {
  if (ctx.lang === "sr") {
    switch (key) {
      case "profitability":
        return `Neto marža od ${formatPercentValue(
          ctx.profitMargin,
          ctx.lang
        )}% nalazi se iznad proseka grane i predstavlja snažnu tačku sistema.`;
      case "liquidity":
        return `Tekući odnos od ${formatRatioValue(
          ctx.currentRatio,
          ctx.lang
        )}x obezbeđuje stabilnu kratkoročnu finansijsku poziciju.`;
      case "leverage":
        return `Odnos duga prema imovini od ${formatPercentValue(
          ctx.debtRatio,
          ctx.lang
        )}% pokazuje da je zaduženost pod kontrolom.`;
      case "capital":
        return `Udeo kapitala od ${formatPercentValue(
          ctx.equityRatio,
          ctx.lang
        )}% potvrđuje stabilniju vlasničku osnovu.`;
      case "efficiency":
        return `Obrt aktive od ${formatRatioValue(
          ctx.assetTurnover,
          ctx.lang
        )}x pokazuje efikasno korišćenje raspoloživih resursa.`;
      case "workforce":
        return `Prihod po zaposlenom od ${formatK(
          ctx.revenuePerEmployee,
          ctx.lang
        )} prevazilazi referentni nivo grane.`;
    }
  }

  switch (key) {
    case "profitability":
      return `Net margin of ${formatPercentValue(
        ctx.profitMargin,
        ctx.lang
      )}% is above the industry average.`;
    case "liquidity":
      return `Current ratio of ${formatRatioValue(
        ctx.currentRatio,
        ctx.lang
      )}x provides strong short-term financial flexibility.`;
    case "leverage":
      return `Debt-to-assets ratio of ${formatPercentValue(
        ctx.debtRatio,
        ctx.lang
      )}% is conservative with unused borrowing capacity.`;
    case "capital":
      return `Equity ratio of ${formatPercentValue(
        ctx.equityRatio,
        ctx.lang
      )}% means the business is primarily self-financed.`;
    case "efficiency":
      return `Asset turnover of ${formatRatioValue(
        ctx.assetTurnover,
        ctx.lang
      )}x shows effective capital deployment.`;
    case "workforce":
      return `Revenue per employee of ${formatK(
        ctx.revenuePerEmployee,
        ctx.lang
      )} exceeds the industry average.`;
  }
}

function weaknessText(
  key: keyof DimensionScores,
  ctx: InterpretContext
): string {
  if (ctx.lang === "sr") {
    switch (key) {
      case "profitability":
        return `Neto marža od ${formatPercentValue(
          ctx.profitMargin,
          ctx.lang
        )}% ukazuje na slabiju otpornost zarade u odnosu na granu.`;
      case "liquidity":
        return `Tekući odnos od ${formatRatioValue(
          ctx.currentRatio,
          ctx.lang
        )}x pokazuje ograničen zaštitni prostor između likvidne imovine i kratkoročnih obaveza.`;
      case "leverage":
        return `Odnos duga prema imovini od ${formatPercentValue(
          ctx.debtRatio,
          ctx.lang
        )}% pokazuje povećanu zavisnost od tuđih izvora finansiranja.`;
      case "capital":
        return `Udeo kapitala od ${formatPercentValue(
          ctx.equityRatio,
          ctx.lang
        )}% ukazuje na slabu vlasničku osnovu.`;
      case "efficiency":
        return `Obrt aktive od ${formatRatioValue(
          ctx.assetTurnover,
          ctx.lang
        )}x pokazuje da deo imovine ne generiše prihod na očekivanom nivou.`;
      case "workforce":
        return `Prihod po zaposlenom od ${formatK(
          ctx.revenuePerEmployee,
          ctx.lang
        )} ispod je referentnog nivoa grane.`;
    }
  }

  switch (key) {
    case "profitability":
      return `Net margin of ${formatPercentValue(
        ctx.profitMargin,
        ctx.lang
      )}% is below the industry average.`;
    case "liquidity":
      return `Current ratio of ${formatRatioValue(
        ctx.currentRatio,
        ctx.lang
      )}x indicates liquid assets barely cover near-term obligations.`;
    case "leverage":
      return `Debt-to-assets ratio of ${formatPercentValue(
        ctx.debtRatio,
        ctx.lang
      )}% means creditors finance a majority of the business.`;
    case "capital":
      return `Equity ratio of ${formatPercentValue(
        ctx.equityRatio,
        ctx.lang
      )}% means the business owns very little of itself.`;
    case "efficiency":
      return `Asset turnover of ${formatRatioValue(
        ctx.assetTurnover,
        ctx.lang
      )}x means the business holds more assets than needed for current revenue.`;
    case "workforce":
      return `Revenue per employee of ${formatK(
        ctx.revenuePerEmployee,
        ctx.lang
      )} is below benchmark.`;
  }
}

function nextStepText(
  key: keyof DimensionScores,
  ctx: InterpretContext
): string {
  if (ctx.lang === "sr") {
    switch (key) {
      case "profitability":
        return ctx.laborCostRatio > 0.7
          ? "Troškovi rada troše više od 70% prihoda. Potrebno je rangirati pozicije prema direktnom doprinosu prihodu i pripremiti plan smanjenja troškova rada."
          : "Potrebno je razdvojiti troškove na fiksne i varijabilne i identifikovati najveće stavke za optimizaciju.";
      case "liquidity":
        return ctx.currentRatio < 1.0
          ? "Likvidnost je ispod kritične granice. Prioritet je ubrzanje naplate i pregovaranje o dužim rokovima plaćanja."
          : "Potrebno je uvesti rolling cash-flow projekciju i definisati minimalnu novčanu rezervu.";
      case "leverage":
        return "Neophodno je napraviti pregled svih obaveza po kamatnoj stopi i roku dospeća i otvoriti razgovore o refinansiranju.";
      case "capital":
        return "Potrebno je zadržavati veći deo dobiti, pregledati neoperativnu imovinu i pripremiti plan jačanja kapitala.";
      case "efficiency":
        return ctx.assetTurnover < 0.5
          ? "Potrebno je popisati imovinu i proceniti njen doprinos prihodu. Neiskorišćenu imovinu treba razmotriti za prodaju ili drugačiji model korišćenja."
          : "Potrebno je rangirati imovinu prema doprinosu prihodu i analizirati efikasnost korišćenja.";
      case "workforce": {
        const gap = (
          ((industryBenchmarks[ctx.industry].revenuePerEmployee -
            ctx.revenuePerEmployee) /
            industryBenchmarks[ctx.industry].revenuePerEmployee) *
          100
        ).toFixed(0);

        return `Prihod po zaposlenom je ${gap}% ispod referentnog nivoa grane. Potrebno je povezati broj zaposlenih sa doprinosom prihodu po odeljenjima.`;
      }
    }
  }

  switch (key) {
    case "profitability":
      return ctx.laborCostRatio > 0.7
        ? "Labor costs consume over 70% of revenue. Rank all roles by direct revenue contribution."
        : "Break down expenses into fixed vs. variable and identify the largest cost items.";
    case "liquidity":
      return ctx.currentRatio < 1.0
        ? "Liquidity is below critical threshold. Accelerate receivables and extend payables."
        : "Implement a 13-week rolling cash flow forecast.";
    case "leverage":
      return "List all debt by interest rate and maturity, and contact lenders about refinancing.";
    case "capital":
      return "Retain a larger share of annual profit and review non-core assets for sale.";
    case "efficiency":
      return ctx.assetTurnover < 0.5
        ? "Catalog every major asset and assess its revenue contribution."
        : "Rank assets by revenue contribution per dollar invested.";
    case "workforce": {
      const gap = (
        ((industryBenchmarks[ctx.industry].revenuePerEmployee -
          ctx.revenuePerEmployee) /
          industryBenchmarks[ctx.industry].revenuePerEmployee) *
        100
      ).toFixed(0);

      return `Revenue per employee is ${gap}% below benchmark. Map each department's headcount against revenue contribution.`;
    }
  }
}

function generateInsights(
  scores: DimensionScores,
  totalScore: number,
  ctx: InterpretContext,
  dimensionMeta: Record<
    keyof DimensionScores,
    {
      label: string;
      weight: number;
      ratioLabel: string;
      ratioFormat: "percent" | "ratio" | "times";
    }
  >
): StrategicInsight {
  const tr = t(ctx.lang);
  const entries = Object.entries(scores) as [keyof DimensionScores, number][];
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  const strongestKey = sorted[0][0];
  const weakestKey = sorted[sorted.length - 1][0];

  const statusLabel =
    totalScore >= 81
      ? tr.summaryStates.high
      : totalScore >= 61
      ? tr.summaryStates.midHigh
      : totalScore >= 41
      ? tr.summaryStates.midLow
      : tr.summaryStates.low;

  return {
    strength: {
      dimension: dimensionMeta[strongestKey].label,
      text: strengthText(strongestKey, ctx),
    },
    weakness: {
      dimension: dimensionMeta[weakestKey].label,
      text: weaknessText(weakestKey, ctx),
    },
    nextStep: nextStepText(weakestKey, ctx),
    executiveSummary:
      ctx.lang === "sr"
        ? `${tr.misc.overallScore}: ${totalScore}/100, ${tr.misc.indicating} ${statusLabel}. ${tr.misc.strongest}: ${dimensionMeta[strongestKey].label} (${scores[strongestKey]}/100). ${tr.misc.weakest}: ${dimensionMeta[weakestKey].label} (${scores[weakestKey]}/100).`
        : `${tr.misc.overallScore}: ${totalScore}/100, ${tr.misc.indicating} ${statusLabel}. ${tr.misc.strongest}: ${dimensionMeta[strongestKey].label} (${scores[strongestKey]}/100). ${tr.misc.weakest}: ${dimensionMeta[weakestKey].label} (${scores[weakestKey]}/100).`,
  };
}

export function calculateBusinessHealth(
  input: BusinessInput,
  lang: Lang = "en"
): BusinessResult {
  const {
    industry,
    revenue,
    expenses,
    cash,
    receivables,
    liabilities,
    shortTermLiabilities,
    equity,
    totalAssets,
    inventory,
    employees,
  } = input;

  const dimensionMeta = getDimensionMeta(lang);

  const profit = revenue - expenses;
  const profitMargin = safe(profit, revenue);
  const currentAssets = cash + receivables + inventory;
  const currentRatio = safe(currentAssets, shortTermLiabilities);
  const debtRatio = safe(liabilities, totalAssets, 1);
  const equityRatio = safe(equity, totalAssets);
  const assetTurnover = safe(revenue, totalAssets);
  const returnOnAssets = safe(profit, totalAssets);
  const returnOnEquity = safe(profit, equity);

  const emp = Math.max(employees, 1);
  const profitPerEmployee = profit / emp;
  const revenuePerEmployee = revenue / emp;
  const costPerEmployee = expenses / emp;
  const workforceEfficiencyRatio = safe(
    costPerEmployee,
    revenuePerEmployee,
    1
  );
  const laborCostRatio = safe(expenses, revenue, 1);

  const ctx: InterpretContext = {
    profitMargin,
    currentRatio,
    debtRatio,
    equityRatio,
    assetTurnover,
    revenuePerEmployee,
    profitPerEmployee,
    laborCostRatio,
    industry,
    lang,
  };

  const scores: DimensionScores = {
    profitability: scoreProfitability(profitMargin),
    liquidity: scoreLiquidity(currentRatio),
    leverage: scoreLeverage(debtRatio),
    capital: scoreCapital(equityRatio),
    efficiency: scoreEfficiency(assetTurnover),
    workforce: scoreWorkforce(
      profitPerEmployee,
      revenuePerEmployee,
      workforceEfficiencyRatio,
      industry
    ),
  };

  const totalScore = Math.round(
    scores.profitability * 0.25 +
      scores.liquidity * 0.2 +
      scores.leverage * 0.15 +
      scores.capital * 0.1 +
      scores.efficiency * 0.15 +
      scores.workforce * 0.15
  );

  let status: string;
  let statusColor: string;

  if (totalScore >= 81) {
    status = translations[lang].statuses.high;
    statusColor = "neon-green";
  } else if (totalScore >= 61) {
    status = translations[lang].statuses.midHigh;
    statusColor = "neon-blue";
  } else if (totalScore >= 41) {
    status = translations[lang].statuses.midLow;
    statusColor = "neon-yellow";
  } else {
    status = translations[lang].statuses.low;
    statusColor = "neon-red";
  }

  const ratioValues: Record<keyof DimensionScores, number> = {
    profitability: profitMargin,
    liquidity: currentRatio,
    leverage: debtRatio,
    capital: equityRatio,
    efficiency: assetTurnover,
    workforce: revenuePerEmployee,
  };

  const dimensions: DimensionDetail[] = (
    Object.keys(dimensionMeta) as (keyof DimensionScores)[]
  ).map((key) => {
    const meta = dimensionMeta[key];
    const interp = interpretDimension(key, scores[key], ctx);

    return {
      key,
      label: meta.label,
      score: scores[key],
      weight: meta.weight,
      ratioLabel: meta.ratioLabel,
      ratioValue: ratioValues[key],
      ratioFormat: meta.ratioFormat,
      benchmark: interp.benchmark,
      interpretation: interp.interpretation,
    };
  });

  const diagnosis = diagnoseWorkforce(
    profitPerEmployee,
    revenuePerEmployee,
    workforceEfficiencyRatio,
    industry
  );

  const workforce: WorkforceIntelligence = {
    profitPerEmployee,
    revenuePerEmployee,
    costPerEmployee,
    workforceEfficiencyRatio,
    laborCostRatio,
    diagnosis,
  };

  const insights = generateInsights(scores, totalScore, ctx, dimensionMeta);

  return {
    profit,
    profitMargin,
    currentAssets,
    currentRatio,
    debtRatio,
    equityRatio,
    assetTurnover,
    returnOnAssets,
    returnOnEquity,
    scores,
    dimensions,
    totalScore,
    status,
    statusColor,
    workforce,
    insights,
  };
}