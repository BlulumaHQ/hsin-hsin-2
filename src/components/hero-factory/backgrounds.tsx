// Designed-slide backgrounds. All canvas, all cursor-reactive, all respect reduced motion.
import { useEffect, useRef } from "react";

export type BgKey =
  | "flow" | "dots" | "blueprint" | "mesh" | "constellation" | "topo"
  | "ripples" | "rain" | "pixels" | "marquee" | "rings" | "noise"
  // Brand-made: drawn from the client's own logo mark, so they never look the same on two sites.
  | "markSwarm" | "markField" | "markEcho";

const DEFAULT_MARK = "M50 4 L92 20 V52 C92 75 74 90 50 96 C26 90 8 75 8 52 V20 Z M50 30 L28 52 L36 60 L50 46 L64 60 L72 52 Z";

const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function hexA(hex: string, a: number) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function DesignedBackground({ mode, bg, color, word = "", active, mark = DEFAULT_MARK, scale = 1, speed = 1 }: { mode: BgKey; bg: string; color: string; word?: string; active: boolean; mark?: string; scale?: number; speed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    let w = 0, h = 0, raf = 0, t = 0;
    const m = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const small = window.innerWidth < 768;
    const still = reduce();
    // per-mode state
    let pts: { x: number; y: number; vx: number; vy: number }[] = [];
    let ripples: { x: number; y: number; r: number }[] = [];
    let grain: HTMLCanvasElement | null = null;
    const markP = new Path2D(mark);
    let swarm: { x: number; y: number; hx: number; hy: number }[] = [];
    const resize = () => {
      w = cv.clientWidth / scale; h = cv.clientHeight / scale;
      cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      if (mode === "constellation") {
        const n = small ? 40 : 90;
        pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 }));
      }
      if (mode === "markSwarm") {
        const S = Math.min(w * 0.55, h * 0.85), ox = w * (small ? 0.5 : 0.7) - S / 2, oy = h / 2 - S / 2;
        const oc = document.createElement("canvas"); oc.width = oc.height = Math.max(1, Math.round(S));
        const o = oc.getContext("2d")!; o.scale(S / 100, S / 100); o.fill(markP, "evenodd");
        const d = o.getImageData(0, 0, oc.width, oc.height).data, step = small ? 9 : 7;
        swarm = [];
        for (let y = 0; y < oc.height; y += step) for (let x = 0; x < oc.width; x += step) if (d[(y * oc.width + x) * 4 + 3] > 128) swarm.push({ x: Math.random() * w, y: Math.random() * h, hx: ox + x, hy: oy + y });
      }
      if (mode === "noise") {
        grain = document.createElement("canvas"); grain.width = 160; grain.height = 160;
        const g = grain.getContext("2d")!, id = g.createImageData(160, 160);
        for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 22; }
        g.putImageData(id, 0, 0);
      }
    };
    const host: HTMLElement | null = cv.closest("section") ?? cv.parentElement;
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); m.tx = (e.clientX - r.left) / scale; m.ty = (e.clientY - r.top) / scale; };
    const leave = () => { m.tx = -9999; m.ty = -9999; };
    const click = (e: PointerEvent) => { if (mode === "ripples") { const r = cv.getBoundingClientRect(); ripples.push({ x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale, r: 0 }); } };
    resize();
    window.addEventListener("resize", resize);
    host?.addEventListener("pointermove", move);
    host?.addEventListener("pointerleave", leave);
    host?.addEventListener("pointerdown", click);
    let lastRipple = 0;

    const draw = () => {
      t += still ? 0 : 0.006 * speed;
      m.x += (m.tx - m.x) * 0.08; m.y += (m.ty - m.y) * 0.08;
      const away = m.x < -1000;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color; ctx.fillStyle = color; ctx.globalAlpha = 1; ctx.lineWidth = 1;

      if (mode === "flow") {
        const lines = small ? 18 : 34;
        for (let i = 0; i < lines; i++) {
          const y0 = (h / (lines - 1)) * i;
          ctx.globalAlpha = 0.12 + 0.2 * (i / lines);
          ctx.beginPath();
          for (let x = 0; x <= w; x += 12) {
            let y = y0 + Math.sin(x * 0.006 + t * 3 + i * 0.35) * 14 + Math.sin(x * 0.013 - t * 2 + i) * 6;
            const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy);
            if (d < 220) y += (dy / (d || 1)) * (220 - d) * 0.35;
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (mode === "dots") {
        const gap = small ? 34 : 28;
        for (let x = gap / 2; x < w; x += gap) for (let y = gap / 2; y < h; y += gap) {
          const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy), f = d < 180 ? (180 - d) / 180 : 0;
          ctx.globalAlpha = 0.16 + f * 0.8;
          ctx.beginPath(); ctx.arc(x + (dx / (d || 1)) * f * 18, y + (dy / (d || 1)) * f * 18, 1.5 + f * 3, 0, 6.283); ctx.fill();
        }
      } else if (mode === "blueprint") {
        const g = small ? 40 : 56;
        for (let x = 0; x < w; x += g) { ctx.globalAlpha = x % (g * 4) === 0 ? 0.28 : 0.1; ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); ctx.stroke(); }
        for (let y = 0; y < h; y += g) { ctx.globalAlpha = y % (g * 4) === 0 ? 0.28 : 0.1; ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); ctx.stroke(); }
        // drafting sweep line
        const sx = ((t * 120) % (w + 200)) - 100;
        ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, h); ctx.stroke();
        if (!away) {
          ctx.globalAlpha = 0.75;
          ctx.beginPath(); ctx.moveTo(m.x, 0); ctx.lineTo(m.x, h); ctx.moveTo(0, m.y); ctx.lineTo(w, m.y); ctx.stroke();
          ctx.beginPath(); ctx.arc(m.x, m.y, 18, 0, 6.283); ctx.stroke();
          ctx.font = "11px ui-monospace, monospace";
          ctx.fillText(`X ${Math.round(m.x)}  Y ${Math.round(m.y)}`, m.x + 24, m.y - 10);
        }
      } else if (mode === "mesh") {
        const blobs = [
          [0.2 + Math.sin(t * 1.3) * 0.1, 0.3 + Math.cos(t) * 0.12, 0.55],
          [0.75 + Math.cos(t * 0.9) * 0.1, 0.65 + Math.sin(t * 1.1) * 0.1, 0.5],
          [away ? 0.55 : m.x / w, away ? 0.2 : m.y / h, 0.35],
        ];
        blobs.forEach(([bx, by, br], i) => {
          const gr = ctx.createRadialGradient(bx * w, by * h, 0, bx * w, by * h, br * Math.max(w, h));
          gr.addColorStop(0, hexA(color, i === 2 ? 0.35 : 0.28)); gr.addColorStop(1, hexA(color, 0));
          ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
        });
      } else if (mode === "constellation") {
        pts.forEach((p) => {
          if (!still) { p.x += p.vx; p.y += p.vy; }
          if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
          const d = Math.hypot(p.x - m.x, p.y - m.y);
          if (d < 140) { p.x += (p.x - m.x) / d * 0.8; p.y += (p.y - m.y) / d * 0.8; }
        });
        for (let i = 0; i < pts.length; i++) {
          ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 1.6, 0, 6.283); ctx.fill();
          for (let j = i + 1; j < pts.length; j++) {
            const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
            if (d < 120) { ctx.globalAlpha = (1 - d / 120) * 0.35; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
          }
        }
      } else if (mode === "topo") {
        const cx = away ? w * 0.68 : m.x, cy = away ? h * 0.5 : m.y;
        for (let k = 1; k < (small ? 16 : 26); k++) {
          ctx.globalAlpha = 0.08 + (k % 5 === 0 ? 0.22 : 0.08);
          ctx.beginPath();
          for (let a = 0; a <= 6.3; a += 0.08) {
            const rr = k * 28 + Math.sin(a * 3 + t * 2 + k * 0.4) * 10 + Math.sin(a * 5 - t) * 6;
            const x = cx + Math.cos(a) * rr * 1.25, y = cy + Math.sin(a) * rr;
            a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.closePath(); ctx.stroke();
        }
      } else if (mode === "ripples") {
        if (!still && t - lastRipple > 0.35) { lastRipple = t; ripples.push({ x: away ? w * (0.3 + Math.random() * 0.6) : m.x, y: away ? h * (0.2 + Math.random() * 0.6) : m.y, r: 0 }); }
        ripples = ripples.filter((r) => r.r < 420);
        ripples.forEach((r) => { r.r += still ? 0 : 2.2; ctx.globalAlpha = (1 - r.r / 420) * 0.55; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 1.4, r.r * 0.6, 0, 0, 6.283); ctx.stroke(); });
      } else if (mode === "rain") {
        const n = small ? 26 : 60;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < n; i++) {
          const seed = (i * 9301 + 49297) % 233280 / 233280;
          const speed = 0.6 + seed;
          const x0 = ((seed * w * 1.6 + t * 220 * speed) % (w + 400)) - 200;
          const y0 = ((seed * 7 % 1) * h);
          const len = 80 + seed * 160;
          const near = Math.hypot(x0 - m.x, y0 - m.y) < 200;
          ctx.globalAlpha = near ? 0.9 : 0.12 + seed * 0.25;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + len * 0.7, y0 - len * 0.7); ctx.stroke();
        }
      } else if (mode === "pixels") {
        const s = small ? 26 : 34;
        for (let x = 0; x < w; x += s) for (let y = 0; y < h; y += s) {
          const d = Math.hypot(x - m.x, y - m.y);
          const wave = (Math.sin(x * 0.02 + y * 0.015 + t * 3) + 1) / 2;
          const f = d < 160 ? (160 - d) / 160 : 0;
          ctx.globalAlpha = wave * 0.07 + f * 0.6;
          const sz = (s - 6) * (0.35 + f * 0.65);
          ctx.fillRect(x + (s - sz) / 2, y + (s - sz) / 2, sz, sz);
        }
      } else if (mode === "marquee") {
        const word2 = (word || "DESIGNED · BUILT · DELIVERED") + "  ·  ";
        const rows = small ? 5 : 7, fs = h / rows;
        ctx.font = `800 ${fs * 0.82}px system-ui, sans-serif`;
        ctx.textBaseline = "middle";
        const tw = ctx.measureText(word2).width;
        for (let i = 0; i < rows; i++) {
          const dir = i % 2 ? 1 : -1;
          const off = ((t * 60 * (1 + i * 0.15) * dir + (away ? 0 : (m.x - w / 2) * 0.05 * dir)) % tw + tw) % tw;
          const y = fs * i + fs / 2;
          const near = !away && Math.abs(y - m.y) < fs / 2;
          ctx.globalAlpha = near ? 0.22 : 0.06;
          for (let x = -off; x < w; x += tw) ctx.fillText(word2, x, y);
        }
      } else if (mode === "rings") {
        const cx = w * 0.72 + (away ? 0 : (m.x - w * 0.72) * 0.08), cy = h * 0.5 + (away ? 0 : (m.y - h / 2) * 0.08);
        for (let k = 1; k <= 8; k++) {
          const rr = k * Math.min(w, h) * 0.065;
          ctx.globalAlpha = 0.1 + (k % 3 === 0 ? 0.18 : 0);
          ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 6.283); ctx.stroke();
          const a = t * (0.6 + k * 0.12) * (k % 2 ? 1 : -1) + k;
          ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.4 + (k % 3), 0, 6.283); ctx.fill();
        }
      } else if (mode === "noise") {
        const sx = away ? w * (0.6 + Math.sin(t) * 0.1) : m.x, sy = away ? h * 0.45 : m.y;
        const gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(w, h) * 0.55);
        gr.addColorStop(0, hexA(color, 0.3)); gr.addColorStop(1, hexA(color, 0));
        ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
        if (grain) { ctx.globalAlpha = 1; const p = ctx.createPattern(grain, "repeat")!; ctx.save(); ctx.translate((t * 900) % 160, (t * 700) % 160); ctx.fillStyle = p; ctx.fillRect(-160, -160, w + 320, h + 320); ctx.restore(); }
      }
      if (mode === "markSwarm") {
        ctx.globalAlpha = 0.85;
        for (const p of swarm) {
          const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy);
          let fx = (p.hx + Math.sin(t * 4 + p.hy * 0.05) * 1.5 - p.x) * (still ? 1 : 0.06), fy = (p.hy + Math.cos(t * 4 + p.hx * 0.05) * 1.5 - p.y) * (still ? 1 : 0.06);
          if (d < 120) { fx += (dx / (d || 1)) * (120 - d) * 0.25; fy += (dy / (d || 1)) * (120 - d) * 0.25; }
          p.x += fx; p.y += fy;
          ctx.fillRect(p.x, p.y, 2.2, 2.2);
        }
      } else if (mode === "markField") {
        const gap = small ? 64 : 78, s = gap * 0.42;
        ctx.lineWidth = 1.2 / (s / 100);
        for (let x = gap / 2; x < w + gap; x += gap) for (let y = gap / 2; y < h + gap; y += gap) {
          const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy), near = away ? 0 : Math.max(0, 1 - d / 320);
          const a = away ? Math.sin(t * 2 + x * 0.01 + y * 0.013) * 0.6 : Math.atan2(dy, dx) + Math.PI / 2;
          ctx.save(); ctx.translate(x, y); ctx.rotate(a * (0.3 + near)); const k = (s / 100) * (1 + near * 0.5); ctx.scale(k, k); ctx.translate(-50, -50);
          ctx.globalAlpha = 0.14 + near * 0.6; ctx.stroke(markP); ctx.restore();
        }
      } else if (mode === "markEcho") {
        const cx = w * (small ? 0.5 : 0.72) + (away ? 0 : (m.x - w / 2) * 0.04), cy = h / 2 + (away ? 0 : (m.y - h / 2) * 0.04);
        const base = Math.min(w, h) * 0.16;
        for (let i = 9; i >= 0; i--) {
          const k = (base * (1 + i * 0.32) + Math.sin(t * 3 - i * 0.6) * 6) / 100;
          ctx.save(); ctx.translate(cx + (away ? 0 : (m.x - cx) * 0.012 * i), cy + (away ? 0 : (m.y - cy) * 0.012 * i)); ctx.scale(k, k); ctx.translate(-50, -50);
          ctx.lineWidth = 1.4 / k; ctx.globalAlpha = i === 0 ? 0.9 : 0.5 - i * 0.045; i === 0 ? ctx.fill(markP, "evenodd") : ctx.stroke(markP); ctx.restore();
        }
      }
      if (!still && active) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      host?.removeEventListener("pointermove", move);
      host?.removeEventListener("pointerleave", leave);
      host?.removeEventListener("pointerdown", click);
    };
  }, [mode, color, word, active, mark, scale, speed]);

  return (
    <div className="absolute inset-0" style={{ background: bg }}>
      <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
    </div>
  );
}
