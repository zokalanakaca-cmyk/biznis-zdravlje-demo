export type Lang = "en" | "sr";

const translations = {
  en: {
    // Nav
    brandName: "Business Health",
    brandSub: "DIAGNOSTIC INTELLIGENCE",
    systemActive: "SYSTEM ACTIVE",

    // Hero
    heroBadge: "FINANCIAL ECOSYSTEM DIAGNOSTICS",
    heroTitle1: "Your finances are the",
    heroTitle2: "ecosystem of your business.",
    heroSubtitle:
      "Every metric is a signal. Every ratio reveals the state of the system.",
    heroSubtitle2:
      "Enter your data — we'll diagnose the financial balance of your business.",

    // Form
    formTitle: "Financial Parameters",
    reset: "RESET",
    demo: "DEMO",
    runDiagnostic: "Run Diagnostic",
    analyzing: "Analyzing…",
    industry: "Industry",

    // Industries
    industryServices: "Professional Services",
    industryTrade: "Trade & Retail",
    industryProduction: "Manufacturing",
    industryTechnology: "Technology",
    industryOther: "Other",

    // Form sections
    sectionRevenue: "Revenue & Costs",
    sectionWorkingCapital: "Working Capital",
    sectionBalanceSheet: "Balance Sheet",
    sectionTeam: "Team",

    // Form fields
    fieldRevenue: "Annual Revenue",
    fieldExpenses: "Operating Expenses",
    fieldCash: "Cash & Equivalents",
    fieldReceivables: "Receivables",
    fieldInventory: "Inventory",
    fieldTotalAssets: "Total Assets",
    fieldLiabilities: "Total Liabilities",
    fieldShortTermLiabilities: "Current Liabilities",
    fieldEquity: "Equity",
    fieldEmployees: "Full-Time Equivalents",

    // Results
    newAnalysis: "New Analysis",
    diagnosticReport: "DIAGNOSTIC REPORT",
    dimensionalAnalysis: "Dimensional Analysis",
    keyIndicators: "Key Indicators",
    vitalityIndex: "Vitality Index",

    // Score statuses
    statusSystemicResilience: "Systemic Resilience",
    statusOperationalStability: "Operational Stability",
    statusStructuralVulnerabilities: "Structural Vulnerabilities",
    statusCriticalInstability: "Critical Instability",

    // Score summaries
    summarySystemicResilience:
      "Strong foundation across all dimensions. Well-positioned for growth.",
    summaryOperationalStability:
      "Fundamentals are sound. Targeted improvements will unlock the next tier.",
    summaryStructuralVulnerabilities:
      "Material weaknesses detected. Strategic intervention required.",
    summaryCriticalInstability:
      "Near-term viability is at risk. Immediate executive action is needed.",

    // Insights
    executiveSummary: "Executive Summary",
    coreStrength: "CORE STRENGTH",
    primaryRisk: "PRIMARY RISK",
    recommendedAction: "RECOMMENDED ACTION",
    workforceIntelligence: "Workforce Intelligence",
    revenuePerFTE: "Revenue / FTE",
    profitPerFTE: "Profit / FTE",
    costPerFTE: "Cost / FTE",
    laborRatio: "Labor Ratio",

    // Premium report
    unlockReport:
      "Unlock the full diagnostic report — executive summary, risk analysis, and strategic roadmap",
    unlockReportSub: "Click to generate the Premium Intelligence Report",
    premiumReportTitle: "Premium Diagnostic Report",
    premiumReportSub: "CONFIDENTIAL — STRATEGIC INTELLIGENCE",
    exportPDF: "Export PDF",
    generatingPDF: "Generating…",
    generatingReport: "GENERATING REPORT...",
    reportRetry: "Retry",
    reportError: "Failed to generate report. Check backend connection.",
    introduction: "Introduction",
    riskInterpretation: "Risk Interpretation",
    strategicDirection: "Strategic Direction",

    // Radar labels
    radarProfitability: "Profitability",
    radarLiquidity: "Liquidity",
    radarLeverage: "Leverage",
    radarCapital: "Capital Structure",
    radarEfficiency: "Asset Efficiency",
    radarWorkforce: "Workforce Intelligence",

    // Loading
    loadingAnalyzing: "ANALYZING...",

    // Footer
    footerLeft: "BUSINESS HEALTH — PROPRIETARY METHODOLOGY",
    footerRight: "CONFIDENTIAL",

    // Errors
    analysisFailed: "Analysis failed. Please check your connection to the backend.",
    analysisComplete: "Analysis complete.",

    // Workforce diagnosis
    diagnosisOptimal:
      "Headcount, cost, and output are well aligned. The team is sized correctly for current revenue levels and margin targets.",
    diagnosisLeanEfficient:
      "The team generates above-average revenue per person at below-average cost. This is a competitive advantage — but monitor for burnout and capacity limits.",
    diagnosisOverstaffed:
      "Revenue per employee is less than half the industry benchmark. Either the team is too large for current volumes, or output per person is structurally low.",
    diagnosisUnderstaffed:
      "Output per person is high, but cost pressure indicates that the team is stretched thin. This creates execution risk.",
    diagnosisCostHeavy:
      "Operating cost per employee consumes 95%+ of the revenue each person generates. The business is one bad quarter away from negative margins.",
    diagnosisLowOutput:
      "Neither revenue nor profit per employee meets industry expectations.",

    // Language
    langEN: "EN",
    langSR: "SR",

    // Currency
    currencyCode: "USD",
    currencySymbol: "$",

    // Generic
    scoreOutOfHundred: "/100",

    // Usage hint
    usageHint: "",
  },

  sr: {
    // Nav
    brandName: "Zdravlje biznisa",
    brandSub: "DIJAGNOSTIČKA INTELIGENCIJA",
    systemActive: "SISTEM AKTIVAN",

    // Hero
    heroBadge: "DIJAGNOSTIKA FINANSIJSKOG EKOSISTEMA",
    heroTitle1: "Vaše finansije su",
    heroTitle2: "ekosistem vašeg poslovanja.",
    heroSubtitle:
      "Svaki pokazatelj je signal. Svaki odnos otkriva stanje sistema.",
    heroSubtitle2:
      "Unesite podatke — dijagnostikujemo finansijsku ravnotežu vašeg poslovanja.",

    // Form
    formTitle: "Finansijski parametri",
    reset: "RESETUJ",
    demo: "DEMO",
    runDiagnostic: "Pokreni dijagnostiku",
    analyzing: "Analiziramo…",
    industry: "Delatnost",

    // Industries
    industryServices: "Profesionalne usluge",
    industryTrade: "Trgovina i maloprodaja",
    industryProduction: "Proizvodnja",
    industryTechnology: "Tehnologija",
    industryOther: "Ostale delatnosti",

    // Form sections
    sectionRevenue: "Prihodi i rashodi",
    sectionWorkingCapital: "Obrtni kapital",
    sectionBalanceSheet: "Bilans stanja",
    sectionTeam: "Tim",

    // Form fields
    fieldRevenue: "Godišnji prihod",
    fieldExpenses: "Operativni troškovi",
    fieldCash: "Gotovina i ekvivalenti",
    fieldReceivables: "Potraživanja",
    fieldInventory: "Zalihe",
    fieldTotalAssets: "Ukupna aktiva",
    fieldLiabilities: "Ukupne obaveze",
    fieldShortTermLiabilities: "Kratkoročne obaveze",
    fieldEquity: "Kapital",
    fieldEmployees: "Ekvivalent punog radnog vremena",

    // Results
    newAnalysis: "Nova analiza",
    diagnosticReport: "DIJAGNOSTIČKI IZVEŠTAJ",
    dimensionalAnalysis: "Dimenzionalna analiza",
    keyIndicators: "Ključni pokazatelji",
    vitalityIndex: "Indeks vitalnosti",

    // Score statuses
    statusSystemicResilience: "Sistemska otpornost",
    statusOperationalStability: "Operativna stabilnost",
    statusStructuralVulnerabilities: "Strukturalne ranjivosti",
    statusCriticalInstability: "Kritična nestabilnost",

    // Score summaries
    summarySystemicResilience:
      "Čvrst temelj u svim dimenzijama. Dobra pozicija za rast.",
    summaryOperationalStability:
      "Osnove su zdrave. Ciljana poboljšanja otključavaju sledeći nivo.",
    summaryStructuralVulnerabilities:
      "Uočene su materijalne slabosti. Potrebna je strateška intervencija.",
    summaryCriticalInstability:
      "Kratkoročna održivost je ugrožena. Neophodna je hitna reakcija rukovodstva.",

    // Insights
    executiveSummary: "Izvršni rezime",
    coreStrength: "KLJUČNA SNAGA",
    primaryRisk: "PRIMARNI RIZIK",
    recommendedAction: "PREPORUČENA AKCIJA",
    workforceIntelligence: "Analiza radne snage",
    revenuePerFTE: "Prihod / zaposleni",
    profitPerFTE: "Profit / zaposleni",
    costPerFTE: "Trošak / zaposleni",
    laborRatio: "Udeo troškova rada",

    // Premium report
    unlockReport:
      "Otključajte kompletan dijagnostički izveštaj — izvršni rezime, analiza rizika i strateški plan",
    unlockReportSub: "Kliknite za generisanje premium izveštaja",
    premiumReportTitle: "Premium dijagnostički izveštaj",
    premiumReportSub: "POVERLJIVO — STRATEŠKA INTELIGENCIJA",
    exportPDF: "Izvezi PDF",
    generatingPDF: "Generisanje…",
    generatingReport: "GENERISANJE IZVEŠTAJA...",
    reportRetry: "Pokušaj ponovo",
    reportError:
      "Generisanje izveštaja nije uspelo. Proverite konekciju sa serverom.",
    introduction: "Uvod",
    riskInterpretation: "Tumačenje rizika",
    strategicDirection: "Strateški pravac",

    // Radar labels
    radarProfitability: "Profitabilnost",
    radarLiquidity: "Likvidnost",
    radarLeverage: "Zaduženost",
    radarCapital: "Struktura kapitala",
    radarEfficiency: "Efikasnost aktive",
    radarWorkforce: "Analiza radne snage",

    // Loading
    loadingAnalyzing: "ANALIZIRAMO...",

    // Footer
    footerLeft: "ZDRAVLJE BIZNISA — ZAŠTIĆENA METODOLOGIJA",
    footerRight: "POVERLJIVO",

    // Errors
    analysisFailed: "Analiza nije uspela. Proverite konekciju sa serverom.",
    analysisComplete: "Analiza je završena.",

    // Workforce diagnosis
    diagnosisOptimal:
      "Broj zaposlenih, troškovi i produktivnost su dobro usklađeni. Tim je pravilno dimenzionisan za trenutni nivo prihoda i ciljane marže.",
    diagnosisLeanEfficient:
      "Tim generiše natprosečan prihod po zaposlenom uz ispodprosečne troškove. Ovo je konkurentska prednost — ali pratite mogućnost preopterećenosti.",
    diagnosisOverstaffed:
      "Prihod po zaposlenom je ispod polovine industrijskog standarda. Tim je ili prevelik za trenutni obim posla, ili je produktivnost strukturalno niska.",
    diagnosisUnderstaffed:
      "Produktivnost po zaposlenom je visoka, ali pritisak na troškove ukazuje na to da je tim preopterećen. Ovo stvara rizik u izvršenju.",
    diagnosisCostHeavy:
      "Operativni trošak po zaposlenom troši 95%+ prihoda koje svaki zaposleni generiše. Jedan loš kvartal može dovesti do negativnih marži.",
    diagnosisLowOutput:
      "Ni prihod ni profit po zaposlenom ne ispunjavaju očekivanja industrije.",

    // Language
    langEN: "EN",
    langSR: "SR",

    // Currency
    currencyCode: "RSD",
    currencySymbol: "RSD",

    // Generic
    scoreOutOfHundred: "/100",

    // Usage hint
    usageHint:
      "Kako koristiti alat:\nUnesite finansijske podatke za period koji analizirate — mesečni, kvartalni ili godišnji.\nVažno je da svi podaci pripadaju istom periodu, kako bi analiza bila tačna i konzistentna.",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;
export default translations;