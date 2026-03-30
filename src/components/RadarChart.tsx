import { DimensionScores } from "@/types/business";
import { motion } from "framer-motion";
import { useEffect, useRef, useState, useCallback } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { TranslationKey } from "@/i18n/translations";

interface Props {
  scores: DimensionScores;
}

const labelKeys: TranslationKey[] = [
  "radarProfitability",
  "radarLiquidity",
  "radarLeverage",
  "radarCapital",
  "radarEfficiency",
  "radarWorkforce",
];

const keys: (keyof DimensionScores)[] = [
  "profitability",
  "liquidity",
  "leverage",
  "capital",
  "efficiency",
  "workforce",
];

const RINGS = 5;
const RING_LABELS = [20, 40, 60, 80, 100];

function getHealthColor(score: number): { r: number; g: number; b: number } {
  if (score >= 70) return { r: 50, g: 210, b: 130 };
  if (score >= 40) return { r: 240, g: 195, b: 50 };
  return { r: 240, g: 80, b: 65 };
}

function getOverallHealth(scores: DimensionScores) {
  return keys.reduce((sum, key) => sum + scores[key], 0) / keys.length;
}

function getOverallHealthColor(scores: DimensionScores) {
  return getHealthColor(getOverallHealth(scores));
}

function getBreathingParams(health: number) {
  if (health >= 70) return { speed: 3200, amplitude: 0.035, jitter: 0 };
  if (health >= 40) return { speed: 2200, amplitude: 0.055, jitter: 0.008 };
  return { speed: 1400, amplitude: 0.08, jitter: 0.02 };
}

function getDimStress(value: number, now: number, idx: number): number {
  if (value >= 60) return 0;
  const intensity = (60 - value) / 60;
  const freq = 4 + intensity * 8;
  return Math.sin(now / (1000 / freq) + idx * 2.3) * intensity * 0.04;
}

export default function RadarChart({ scores }: Props) {
  const { t } = useLanguage();
  const labels = labelKeys.map((key) => t(key));

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    label: string;
    value: number;
  } | null>(null);

  const pointPositionsRef = useRef<
    { x: number; y: number; label: string; value: number }[]
  >([]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      let found = false;

      for (const pt of pointPositionsRef.current) {
        const dx = mx - pt.x;
        const dy = my - pt.y;

        if (dx * dx + dy * dy < 320) {
          setTooltip(pt);
          found = true;
          break;
        }
      }

      if (!found) {
        setTooltip(null);
      }
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const container = canvas.parentElement;
    const w = container ? container.offsetWidth : 0;
    const h = container ? container.offsetHeight : 0;
    const size = Math.max(Math.min(w || 480, h || 480, 540), 320);
    const dpr = window.devicePixelRatio || 1;

    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const maxR = size * 0.34;
    const n = 6;

    const getPoint = (i: number, r: number) => {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
      };
    };

    const healthColor = getOverallHealthColor(scores);
    const avgHealth = getOverallHealth(scores);
    const breathing = getBreathingParams(avgHealth);
    const startTime = performance.now();

    let animId: number;

    const rawValues = keys.map((key) => scores[key]);
    const safeValues = rawValues.every((v) => !v || !Number.isFinite(v))
      ? [20, 80, 40, 60, 90, 30]
      : rawValues.map((v) => (Number.isFinite(v) ? v : 0));

    const draw = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const ease = Math.min(elapsed / 1.0, 1);
      const eased = 1 - Math.pow(1 - ease, 3);

      const breathPhase = Math.sin(now / breathing.speed);
      const breathScale = 1 + breathPhase * breathing.amplitude * eased;
      const microBreath =
        Math.sin(now / (breathing.speed * 0.37)) * breathing.amplitude * 0.3;
      const shimmer = 0.88 + 0.12 * Math.sin(now / 2400);

      const jitterX = breathing.jitter * Math.sin(now / 130) * eased;
      const jitterY = breathing.jitter * Math.cos(now / 170) * eased;

      ctx.clearRect(0, 0, size, size);

      const auraGrad = ctx.createRadialGradient(
        cx,
        cy,
        maxR * 0.05,
        cx,
        cy,
        maxR * 1.5
      );

      const auraAlpha = (0.06 + breathPhase * 0.02) * eased;
      auraGrad.addColorStop(
        0,
        `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${auraAlpha})`
      );
      auraGrad.addColorStop(
        0.5,
        `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${
          auraAlpha * 0.4
        })`
      );
      auraGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = auraGrad;
      ctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.translate(cx + jitterX, cy + jitterY);
      ctx.scale(1, 0.93);
      ctx.translate(-cx, -cy);

      for (let ring = 1; ring <= RINGS; ring++) {
        const ringBreath = 1 + breathPhase * 0.008 * (ring / RINGS);
        const r = (ring / RINGS) * maxR * ringBreath;
        const isOuter = ring === RINGS;
        const alpha = isOuter ? 0.28 * shimmer : 0.09 * shimmer;

        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const p = getPoint(i % n, r);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${alpha})`;
        ctx.lineWidth = isOuter ? 1.2 : 0.6;
        ctx.stroke();

        const labelPt = getPoint(0, r);
        ctx.font = `600 ${size < 360 ? 9 : 10}px Inter, "Segoe UI", Roboto, sans-serif`;
        ctx.fillStyle = `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, 0.38)`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(`${RING_LABELS[ring - 1]}`, labelPt.x + 6, labelPt.y);
      }

      for (let i = 0; i < n; i++) {
        const p = getPoint(i, maxR);
        const grad = ctx.createLinearGradient(cx, cy, p.x, p.y);
        grad.addColorStop(
          0,
          `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, 0.03)`
        );
        grad.addColorStop(
          1,
          `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${
            0.18 * shimmer
          })`
        );
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      const nucleusR = Math.max(0.5, (2.5 + breathPhase * 0.8) * eased);
      ctx.beginPath();
      ctx.arc(cx, cy, nucleusR, 0, Math.PI * 2);
      const nucleusAlpha = 0.3 + breathPhase * 0.1;
      ctx.fillStyle = `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${nucleusAlpha})`;
      ctx.shadowColor = `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, 0.3)`;
      ctx.shadowBlur = 8 * eased;
      ctx.fill();
      ctx.shadowBlur = 0;

      const values = safeValues.map((v, i) => {
        const base = Math.max(v / 100, 0.03) * eased;
        const dimBreath = breathPhase * breathing.amplitude * (v >= 60 ? 0.5 : 1.5);
        const stress = getDimStress(v, now, i);
        return base * (breathScale + microBreath) + dimBreath * 0.02 + stress;
      });

      const dataPoints: { x: number; y: number }[] = [];

      ctx.beginPath();
      values.forEach((v, i) => {
        const p = getPoint(i, Math.max(v, 0.01) * maxR);
        dataPoints.push(p);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();

      const polyGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
      const fillAlpha = (0.3 + breathPhase * 0.06) * eased;
      polyGrad.addColorStop(
        0,
        `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${
          fillAlpha * 1.2
        })`
      );
      polyGrad.addColorStop(
        0.5,
        `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${
          fillAlpha * 0.7
        })`
      );
      polyGrad.addColorStop(
        1,
        `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${
          fillAlpha * 0.2
        })`
      );
      ctx.fillStyle = polyGrad;
      ctx.fill();

      const strokeAlpha = (0.85 + breathPhase * 0.1) * eased;
      ctx.strokeStyle = `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${strokeAlpha})`;
      ctx.lineWidth = 2.2;
      ctx.shadowColor = `rgba(${healthColor.r}, ${healthColor.g}, ${healthColor.b}, ${
        (0.5 + breathPhase * 0.15) * eased
      })`;
      ctx.shadowBlur = (16 + breathPhase * 4) * eased;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.18 + breathPhase * 0.04) * eased})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      safeValues.forEach((v, i) => {
        if (v < 35) {
          const p = dataPoints[i];
          const tensionAlpha = ((35 - v) / 35) * 0.15 * eased;
          const pulseAlpha = tensionAlpha * (0.7 + 0.3 * Math.sin(now / 600 + i));

          ctx.beginPath();
          ctx.setLineDash([3, 6]);
          ctx.moveTo(cx, cy);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(240, 80, 65, ${pulseAlpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      const storedPoints: { x: number; y: number; label: string; value: number }[] = [];

      dataPoints.forEach((p, i) => {
        const raw = safeValues[i];
        const ptColor = getHealthColor(raw);
        const isWeak = raw < 40;
        const isCritical = raw < 20;

        const pulseSpeed = isCritical ? 400 : isWeak ? 600 : 900;
        const pulse = 0.85 + 0.15 * Math.sin(now / pulseSpeed + i * 1.1);
        const ptSize = isCritical ? 7 : isWeak ? 6.5 : 5.5;

        ctx.beginPath();
        const glowR = Math.max(0.1, (isWeak ? 16 : 10) * eased * pulse);
        ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${ptColor.r}, ${ptColor.g}, ${ptColor.b}, ${
          (isWeak ? 0.22 : 0.1) * eased
        })`;
        ctx.fill();

        if (isCritical) {
          ctx.beginPath();
          const distressR = Math.max(
            0.1,
            22 * eased * (0.6 + 0.4 * Math.sin(now / 350 + i))
          );
          ctx.arc(p.x, p.y, distressR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(240, 80, 65, ${0.12 * eased * pulse})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }

        const dotR = Math.max(0.1, ptSize * eased * pulse);
        ctx.beginPath();
        ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${ptColor.r}, ${ptColor.g}, ${ptColor.b}, ${0.95 * eased})`;
        ctx.shadowColor = `rgba(${ptColor.r}, ${ptColor.g}, ${ptColor.b}, ${
          isWeak ? 0.8 : 0.5
        })`;
        ctx.shadowBlur = (isWeak ? 14 : 8) * eased;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, dotR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(isWeak ? 0.35 : 0.2) * eased})`;
        ctx.lineWidth = isWeak ? 1.2 : 0.8;
        ctx.stroke();

        storedPoints.push({ x: p.x, y: p.y, label: labels[i], value: raw });
      });

      pointPositionsRef.current = storedPoints;
      ctx.restore();

      for (let i = 0; i < n; i++) {
        const raw = safeValues[i];
        const ptColor = getHealthColor(raw);
        const isWeak = raw < 40;
        const isCritical = raw < 20;
        const labelDist = maxR * 0.93 + (size < 360 ? 30 : 42);
        const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
        const lx = cx + labelDist * Math.cos(angle);
        const ly = cy + labelDist * Math.sin(angle) * 0.93;

        ctx.font = `600 ${size < 360 ? 10 : 12}px Inter, "Segoe UI", Roboto, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const labelAlpha = isCritical ? 1 : isWeak ? 0.95 : 0.82;
        ctx.fillStyle = `rgba(200, 215, 235, ${labelAlpha})`;
        ctx.fillText(labels[i], lx, ly - 10);

        ctx.font = `${isWeak ? 800 : 700} ${size < 360 ? 13 : 15}px Inter, "Segoe UI", Roboto, sans-serif`;
        ctx.fillStyle = `rgba(${ptColor.r}, ${ptColor.g}, ${ptColor.b}, 0.95)`;

        if (isCritical) {
          const critPulse = 0.3 + 0.2 * Math.sin(now / 500);
          ctx.shadowColor = `rgba(${ptColor.r}, ${ptColor.g}, ${ptColor.b}, ${critPulse})`;
          ctx.shadowBlur = 8;
        } else if (isWeak) {
          ctx.shadowColor = `rgba(${ptColor.r}, ${ptColor.g}, ${ptColor.b}, 0.4)`;
          ctx.shadowBlur = 6;
        }

        ctx.fillText(`${raw}`, lx, ly + 11);
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(animId);
  }, [scores, labels]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2, duration: 0.6, ease: "easeOut" }}
      className="relative w-full max-w-lg mx-auto aspect-square"
    >
      <div
        className="absolute inset-0 rounded-full opacity-25 blur-3xl pointer-events-none"
        style={{
          background: `radial-gradient(circle, rgba(${(() => {
            const c = getOverallHealthColor(scores);
            return `${c.r},${c.g},${c.b}`;
          })()}, 0.18) 0%, transparent 70%)`,
        }}
      />

      <canvas
        ref={canvasRef}
        className="w-full h-full relative z-10 cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      />

      {tooltip && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="absolute z-20 pointer-events-none px-4 py-2.5 rounded-xl border border-border/40 bg-card/95 backdrop-blur-lg shadow-xl"
          style={{ left: tooltip.x - 50, top: tooltip.y - 58 }}
        >
          <div className="text-xs text-muted-foreground font-medium tracking-wide font-sans">
            {tooltip.label}
          </div>
          <div
            className="text-lg font-bold font-sans"
            style={{
              color: (() => {
                const c = getHealthColor(tooltip.value);
                return `rgb(${c.r},${c.g},${c.b})`;
              })(),
            }}
          >
            {tooltip.value}
            <span className="text-sm text-muted-foreground font-normal">/100</span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}