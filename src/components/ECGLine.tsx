import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface Props {
  score: number;
  statusColor: string;
}

const colorRgb: Record<string, [number, number, number]> = {
  "neon-green": [30, 180, 114],
  "neon-blue": [28, 163, 255],
  "neon-yellow": [230, 168, 25],
  "neon-red": [209, 61, 61],
};

function rgba(key: string, a: number) {
  const [r, g, b] = colorRgb[key] || colorRgb["neon-blue"];
  return `rgba(${r},${g},${b},${a})`;
}
function rgb(key: string) {
  const [r, g, b] = colorRgb[key] || colorRgb["neon-blue"];
  return `rgb(${r},${g},${b})`;
}

/**
 * Realistic ECG PQRST waveform generator.
 * Models: P-wave, QRS complex (sharp spike), T-wave, baseline noise.
 */
function ecgWaveform(phase: number, amplitude: number, irregularity: number): number {
  // Normalize phase to 0..1 within one heartbeat cycle
  const p = ((phase % 1) + 1) % 1;

  // Baseline with subtle respiratory drift
  let y = 0;

  // P-wave: small rounded bump (atrial depolarization)
  if (p > 0.10 && p < 0.20) {
    const t = (p - 0.10) / 0.10;
    y = Math.sin(t * Math.PI) * amplitude * 0.15;
  }
  // PR segment: brief flat
  else if (p >= 0.20 && p < 0.25) {
    y = 0;
  }
  // Q-wave: small downward dip
  else if (p >= 0.25 && p < 0.28) {
    const t = (p - 0.25) / 0.03;
    y = -Math.sin(t * Math.PI) * amplitude * 0.25;
  }
  // R-wave: sharp tall spike UP (ventricular depolarization)
  else if (p >= 0.28 && p < 0.33) {
    const t = (p - 0.28) / 0.05;
    y = Math.sin(t * Math.PI) * amplitude * 1.0;
  }
  // S-wave: sharp dip below baseline
  else if (p >= 0.33 && p < 0.37) {
    const t = (p - 0.33) / 0.04;
    y = -Math.sin(t * Math.PI) * amplitude * 0.35;
  }
  // ST segment: slightly elevated return
  else if (p >= 0.37 && p < 0.45) {
    const t = (p - 0.37) / 0.08;
    y = t * amplitude * 0.05;
  }
  // T-wave: broad rounded bump (ventricular repolarization)
  else if (p >= 0.45 && p < 0.62) {
    const t = (p - 0.45) / 0.17;
    y = Math.sin(t * Math.PI) * amplitude * 0.3;
  }
  // U-wave: very subtle small bump (sometimes present)
  else if (p >= 0.65 && p < 0.72) {
    const t = (p - 0.65) / 0.07;
    y = Math.sin(t * Math.PI) * amplitude * 0.05;
  }
  // Baseline
  else {
    y = Math.sin(phase * 0.7) * amplitude * 0.01;
  }

  // Add noise based on health — unhealthy = more noise
  y += (Math.random() - 0.5) * irregularity * amplitude * 0.15;

  return y;
}

export default function ECGLine({ score, statusColor }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();

    const dw = canvas.offsetWidth;
    const dh = canvas.offsetHeight;
    const mid = dh / 2;

    let offset = 0;

    // Score-based parameters mapped to medical BPM tiers
    // HEALTHY (70-100): clean, stable sinus rhythm, 60-80 BPM
    // WARNING (40-70): moderate, slightly inconsistent, 90-110 BPM
    // CRITICAL (0-40): low amplitude, irregular stressed rhythm, 120-150 BPM (NOT flatline)
    const amplitude = score >= 70 ? 22 : score >= 40 ? 15 : 8;
    const irregularity = score >= 70 ? 0.05 : score >= 40 ? 0.55 : 1.2;
    const speed = score >= 70 ? 0.9 : score >= 40 ? 1.8 : 3.0;
    const cyclesPerScreen = score >= 70 ? 2.5 : score >= 40 ? 4.5 : 6.5;

    let animId: number;
    const draw = () => {
      ctx.clearRect(0, 0, dw, dh);

      // Subtle grid lines
      ctx.strokeStyle = rgba(statusColor, 0.04);
      ctx.lineWidth = 0.5;
      for (let gy = 0; gy < dh; gy += 12) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(dw, gy);
        ctx.stroke();
      }
      for (let gx = 0; gx < dw; gx += 12) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, dh);
        ctx.stroke();
      }

      // Fading gradient behind the trace
      const grad = ctx.createLinearGradient(0, 0, dw, 0);
      grad.addColorStop(0, rgba(statusColor, 0));
      grad.addColorStop(0.3, rgba(statusColor, 0.03));
      grad.addColorStop(0.7, rgba(statusColor, 0.05));
      grad.addColorStop(1, rgba(statusColor, 0));

      // ECG waveform path — using realistic PQRST model
      const points: { x: number; y: number }[] = [];
      for (let x = 0; x < dw; x++) {
        const phase = ((x + offset) / dw) * cyclesPerScreen;
        const ecgY = ecgWaveform(phase, amplitude, irregularity);
        points.push({ x, y: mid - ecgY }); // invert so R-wave goes UP visually
      }

      // Fill area under curve
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      points.forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.lineTo(dw, mid);
      ctx.closePath();
      ctx.fill();

      // Main trace with glow
      const mainColor = rgb(statusColor);
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2;
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = 16;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      // Second pass: thinner bright core line
      ctx.shadowBlur = 0;
      ctx.strokeStyle = rgba(statusColor, 0.5);
      ctx.lineWidth = 1;
      ctx.beginPath();
      points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      // Leading pulse dot
      const leadIdx = Math.floor(dw * 0.78);
      const leadPt = points[Math.min(leadIdx, points.length - 1)];
      if (leadPt) {
        const glowGrad = ctx.createRadialGradient(leadPt.x, leadPt.y, 0, leadPt.x, leadPt.y, 12);
        glowGrad.addColorStop(0, rgba(statusColor, 0.6));
        glowGrad.addColorStop(0.5, rgba(statusColor, 0.15));
        glowGrad.addColorStop(1, rgba(statusColor, 0));
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(leadPt.x, leadPt.y, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(leadPt.x, leadPt.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = mainColor;
        ctx.fill();
      }

      offset += speed;
      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [score, statusColor]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4, duration: 0.8 }}
      className="w-full h-20 overflow-hidden rounded-xl glass-panel-elevated relative"
    >
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "linear-gradient(90deg, hsl(var(--background)) 0%, transparent 8%, transparent 92%, hsl(var(--background)) 100%)"
      }} />
    </motion.div>
  );
}
