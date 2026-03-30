// ====================================================================
// API Client — Frontend → Backend communication
// ====================================================================

import { BusinessInput, BusinessResult, PremiumReportData } from "@/types/business";
import type { Lang } from "@/i18n/translations";

const API_BASE = "http://localhost:3002";

class ApiError extends Error {
  status: number;
  details?: string[];

  constructor(status: number, message: string, details?: string[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export function getCurrentLanguage(): Lang {
  if (typeof window === "undefined") return "en";
  return localStorage.getItem("app-language") === "sr" ? "sr" : "en";
}

function resolveLanguage(lang?: Lang): Lang {
  return lang ?? getCurrentLanguage();
}

async function request<T>(
  path: string,
  body: BusinessInput,
  lang?: Lang
): Promise<T> {
  const resolvedLang = resolveLanguage(lang);

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...body,
      lang: resolvedLang,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new ApiError(
      res.status,
      err.error || "Request failed",
      err.details
    );
  }

  return res.json() as Promise<T>;
}

// ANALYZE
export async function analyzeBusinessHealth(
  input: BusinessInput,
  lang?: Lang
): Promise<BusinessResult> {
  const resolvedLang = resolveLanguage(lang);

  const data = await request<{ success: boolean; result: BusinessResult }>(
    "/api/v1/analyze",
    input,
    resolvedLang
  );

  return data.result;
}

// REPORT
export async function generateReport(
  input: BusinessInput,
  lang?: Lang
): Promise<PremiumReportData> {
  const resolvedLang = resolveLanguage(lang);

  const data = await request<{ success: boolean; report: PremiumReportData }>(
    "/api/v1/report/generate",
    input,
    resolvedLang
  );

  return data.report;
}

// PDF
export async function downloadReportPDF(
  input: BusinessInput,
  lang?: Lang
): Promise<void> {
  const resolvedLang = resolveLanguage(lang);

  const res = await fetch(`${API_BASE}/api/v1/report/pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...input,
      lang: resolvedLang,
    }),
  });

  if (!res.ok) {
    let message = "PDF generation failed";

    try {
      const err = await res.json();
      message = err?.error || message;
    } catch {
      // zadrži podrazumevanu poruku
    }

    throw new ApiError(res.status, message);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download =
    resolvedLang === "sr"
      ? "Dijagnostički_izveštaj.pdf"
      : "Business_Health_Diagnostic_Report.pdf";

  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}

export { ApiError };