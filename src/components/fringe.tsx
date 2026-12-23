import { useEffect, useRef } from "react";
import { COMPANIES } from "@/lib/facts";

// Footer fringe: the loose warp ends hanging below the finished cloth. Each thread is a small
// pendulum; the cursor brushes them aside. Phones get a slow breeze. Static for reduced motion.
export function Fringe({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, raf = 0, last = performance.now(), tt = 0;
    let th: { x: number; a: number; v: number; len: number; c: string }[] = [];
    const m = { x: -999, y: -999, px: -999 };
    function layout() {
      const r = cv!.getBoundingClientRect();
      W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
      cv!.width = Math.round(W * dpr); cv!.height = Math.round(H * dpr);
      const gap = W < 768 ? 9 : 8;
      const n = Math.floor(W / gap);
      th = Array.from({ length: n }, (_, i) => ({ x: i * gap + gap / 2, a: 0, v: 0, len: H * (0.55 + ((i * 37) % 11) / 25), c: COMPANIES[Math.floor(i / 3) % COMPANIES.length].thread }));
    }
    function draw() {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, W, H);
      ctx!.lineWidth = 1.5;
      for (const t of th) {
        ctx!.strokeStyle = t.c;
        ctx!.globalAlpha = 0.75;
        ctx!.beginPath();
        ctx!.moveTo(t.x, 0);
        ctx!.quadraticCurveTo(t.x + t.a * 0.3, t.len * 0.5, t.x + t.a, t.len);
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;
    }
    function frame(now: number) {
      const dt = Math.min(0.033, (now - last) / 1000); last = now; tt += dt;
      for (const t of th) {
        const d = t.x - m.x;
        if (Math.abs(d) < 30 && m.y > 0 && m.y < H) t.v += (m.x - m.px) * 6;
        const breeze = Math.sin(tt * 0.9 + t.x * 0.02) * 3;
        t.v += (-40 * (t.a - breeze) - 3 * t.v) * dt;
        t.a += t.v * dt;
        t.a = Math.max(-40, Math.min(40, t.a));
      }
      m.px = m.x;
      draw();
      raf = requestAnimationFrame(frame);
    }
    layout(); draw();
    const ro = new ResizeObserver(() => { layout(); draw(); });
    ro.observe(cv);
    if (reduce) return () => ro.disconnect();
    const host = cv.parentElement!;
    const mv = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; };
    const lv = () => { m.x = m.y = -999; };
    host.addEventListener("pointermove", mv, { passive: true });
    host.addEventListener("pointerleave", lv);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(frame); } });
    io.observe(cv);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); host.removeEventListener("pointermove", mv); host.removeEventListener("pointerleave", lv); };
  }, []);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
