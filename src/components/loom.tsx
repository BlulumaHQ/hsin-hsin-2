import { useEffect, useRef } from "react";
import { COMPANIES } from "@/lib/facts";
import { useLang } from "@/lib/i18n";

// The idea of this site: HSIN HSIN is a loom. The four bars of the logo are warp threads; each
// company is a weft colour (taken from that company's own logo) woven across them, so the five
// companies make one cloth. Warp threads are strings: the cursor plucks them, a click sends a
// wave across, and the shuttle weaves the five bands one row at a time.
//
// Modes: "hero" (weaves on load, interactive), "still" (fully woven, no motion: reduced motion),
// "broken" (404: one warp thread snapped, nothing woven past it).

type Props = {
  className?: string;
  mode?: "hero" | "broken";
  /** fraction of the width where the warp starts (desktop) */
  from?: number;
  labels?: boolean;
};

type Thread = { x: number; a: number; v: number; push: number };


export function Loom({ className = "", mode = "hero", from = 0.46, labels = true }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { lang, t } = useLang();
  const langRef = useRef(lang);
  langRef.current = lang;
  const tRef = useRef(t);
  tRef.current = t;

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;
    let W = 0, H = 0, dpr = 1, x0 = 0, fell = 0, warpTop = 0;
    let threads: Thread[] = [];
    let mobile = false;
    let ROWS = 6, ROW_H = 7, GAP = 6; // rows per company band, row height, gap between bands
    let rows = 0; // rows woven so far
    let totalRows = COMPANIES.length * ROWS;
    let shuttle = 0; // 0..1 across the current row
    let dir = 1;
    const mouse = { x: -9999, y: -9999, px: -9999, in: false };
    let raf = 0, last = performance.now(), idle = 0;
    const font = getComputedStyle(document.body).fontFamily;

    const fabricH = () => COMPANIES.length * (ROWS * ROW_H) + (COMPANIES.length - 1) * GAP;

    function layout() {
      const r = cv!.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv!.width = Math.round(W * dpr); cv!.height = Math.round(H * dpr);
      mobile = W < 768;
      ROWS = mobile ? 3 : 6; ROW_H = mobile ? 6 : 7; GAP = mobile ? 4 : 6;
      const wasDone = rows >= totalRows;
      totalRows = COMPANIES.length * ROWS;
      rows = wasDone && rows > 0 ? totalRows : Math.min(rows, totalRows);
      x0 = mobile ? 0 : W * (W < 1024 ? Math.max(from, 0.5) : from);
      const gap = mobile ? 13 : 15;
      const n = Math.max(8, Math.floor((W - x0 - 24) / gap));
      const startX = x0 + (W - x0 - (n - 1) * gap) / 2;
      threads = Array.from({ length: n }, (_, i) => ({ x: startX + i * gap, a: 0, v: 0, push: 0 }));
      warpTop = mobile ? 8 : 0;
      // the fabric sits at the bottom of the loom; on phones it stays in the top part (words are below)
      const bottom = mobile ? Math.min(H * 0.34, 190) : H - 56;
      fell = bottom - fabricH();
      if (mode === "broken" || reduce) rows = mode === "broken" ? ROWS * 2 + 3 : totalRows;
    }

    // y position of row r (0 = bottom row of the first company)
    const rowY = (r: number) => {
      const band = Math.floor(r / ROWS);
      const bottom = fell + fabricH();
      return bottom - (r + 1) * ROW_H - band * GAP + ROW_H / 2;
    };
    const fellNow = () => (rows === 0 ? fell + fabricH() : rowY(rows - 1) - ROW_H / 2);

    function draw() {
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, W, H);
      const top = warpTop;
      const f = fellNow();
      const len = Math.max(40, f - top);
      const bottom = fell + fabricH();

      // weft rows (drawn first; warps go over them, then "over" crossings are redrawn on top)
      ctx!.lineCap = "butt";
      for (let r = 0; r < rows; r++) {
        const c = COMPANIES[Math.floor(r / ROWS)];
        const y = rowY(r);
        ctx!.strokeStyle = c.thread;
        ctx!.lineWidth = ROW_H - 1.5;
        ctx!.beginPath();
        ctx!.moveTo(threads[0].x - 6, y);
        const end = r === rows - 1 && shuttle < 1 && mode === "hero" ? threads[0].x + (threads[threads.length - 1].x - threads[0].x) * (dir > 0 ? shuttle : 1) : threads[threads.length - 1].x + 6;
        ctx!.lineTo(end, y);
        ctx!.stroke();
      }

      // warp threads
      for (let i = 0; i < threads.length; i++) {
        const th = threads[i];
        if (mode === "broken" && i === Math.floor(threads.length * 0.55)) {
          // the snapped thread: hangs from the top, curls at the end
          ctx!.strokeStyle = "rgba(215,174,128,.75)";
          ctx!.lineWidth = 1.6;
          ctx!.beginPath();
          ctx!.moveTo(th.x, top);
          ctx!.bezierCurveTo(th.x, top + len * 0.35, th.x + 18, top + len * 0.5, th.x + 6, top + len * 0.58);
          ctx!.stroke();
          ctx!.beginPath();
          ctx!.moveTo(th.x, bottom);
          ctx!.bezierCurveTo(th.x, bottom - 40, th.x - 16, bottom - 60, th.x - 4, bottom - 78);
          ctx!.stroke();
          continue;
        }
        ctx!.strokeStyle = "rgba(215,174,128,.62)";
        ctx!.lineWidth = 1.4;
        ctx!.beginPath();
        const steps = 22;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const y = top + u * len;
          let dx = th.a * Math.sin(Math.PI * u);
          if (th.push) dx += th.push * Math.exp(-((y - mouse.y) ** 2) / (2 * 70 * 70));
          if (s === 0) ctx!.moveTo(th.x + dx, y); else ctx!.lineTo(th.x + dx, y);
        }
        ctx!.lineTo(th.x, bottom + 14);
        ctx!.stroke();
      }

      // "over" crossings: weft passes over every other warp, alternating each row (plain weave)
      for (let r = 0; r < rows; r++) {
        const c = COMPANIES[Math.floor(r / ROWS)];
        const y = rowY(r);
        ctx!.strokeStyle = c.thread;
        ctx!.lineWidth = ROW_H - 1.5;
        ctx!.beginPath();
        const partial = r === rows - 1 && shuttle < 1 && mode === "hero";
        const lim = partial ? threads[0].x + (threads[threads.length - 1].x - threads[0].x) * shuttle : Infinity;
        for (let i = r % 2; i < threads.length; i += 2) {
          const x = threads[i].x;
          if (x > lim) break;
          ctx!.moveTo(x - 2.5, y);
          ctx!.lineTo(x + 2.5, y);
        }
        ctx!.stroke();
        // a faint shadow line between rows for depth
        ctx!.strokeStyle = "rgba(15,21,38,.18)";
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(threads[0].x - 6, y + ROW_H / 2 - 0.5);
        ctx!.lineTo(threads[threads.length - 1].x + 6, y + ROW_H / 2 - 0.5);
        ctx!.stroke();
      }

      // the shuttle
      if (mode === "hero" && rows > 0 && rows <= totalRows && shuttle < 1) {
        const y = rowY(rows - 1);
        const span = threads[threads.length - 1].x - threads[0].x;
        const sx = dir > 0 ? threads[0].x + span * shuttle : threads[threads.length - 1].x - span * shuttle;
        ctx!.fillStyle = "#D7AE80";
        ctx!.beginPath();
        ctx!.moveTo(sx - 16, y);
        ctx!.quadraticCurveTo(sx, y - 6, sx + 16, y);
        ctx!.quadraticCurveTo(sx, y + 6, sx - 16, y);
        ctx!.fill();
      }

      // band labels (company + year) on a small indigo chip at the left of each band
      if (labels && !mobile) {
        ctx!.font = `500 16px ${font}`;
        ctx!.textBaseline = "middle";
        ctx!.textAlign = "left";
        for (let b = 0; b < COMPANIES.length; b++) {
          if (rows < b * ROWS + ROWS) break;
          const c = COMPANIES[b];
          const y = rowY(b * ROWS + ROWS / 2 - 0.5);
          const name = langRef.current === "zh" ? c.name.zh : c.name.en;
          const txt = `${name}${c.since ? "  ·  " + c.since : ""}`;
          const w = ctx!.measureText(txt).width;
          const lx = threads[0].x + 14;
          ctx!.fillStyle = "rgba(15,21,38,.9)";
          ctx!.beginPath();
          ctx!.roundRect(lx - 10, y - 14, w + 20, 28, 14);
          ctx!.fill();
          ctx!.fillStyle = "#F4F3EF";
          ctx!.fillText(txt, lx, y + 1);
        }
      }
    }

    function step(dt: number) {
      // weaving
      if (mode === "hero" && rows <= totalRows) {
        if (rows === 0) { rows = 1; shuttle = 0; dir = 1; }
        shuttle += dt / (mobile ? 0.16 : 0.2);
        if (shuttle >= 1) {
          if (rows < totalRows) {
            // beat the new row in: a small pluck across the warp
            for (const th of threads) th.v += (Math.random() - 0.5) * 20;
            rows++; shuttle = 0; dir = -dir;
          } else { shuttle = 1; rows = totalRows; }
        }
      }
      // cursor
      for (const th of threads) {
        if (mouse.in && mode === "hero") {
          const d = th.x - mouse.x;
          const near = Math.abs(d) < 42 && mouse.y < fellNow();
          th.push += ((near ? Math.sign(d || 1) * (42 - Math.abs(d)) * 0.55 : 0) - th.push) * Math.min(1, dt * 14);
          // crossing a thread plucks it
          if ((mouse.px - th.x) * (mouse.x - th.x) < 0 && mouse.y < fellNow()) th.v += (mouse.x - mouse.px) * 9;
        } else th.push *= 0.9;
        // damped string
        th.v += (-120 * th.a - 2.2 * th.v) * dt;
        th.a += th.v * dt;
        th.a = Math.max(-34, Math.min(34, th.a));
      }
      mouse.px = mouse.x;
      // phones and idle desktops: a soft breeze plucks a thread now and then
      idle += dt;
      if ((coarse || !mouse.in) && idle > 1.4) {
        idle = 0;
        const i = Math.floor(Math.random() * threads.length);
        for (let k = -2; k <= 2; k++) if (threads[i + k]) threads[i + k].v += (14 - Math.abs(k) * 5) * (Math.random() > 0.5 ? 1 : -1) * 6;
      }
    }

    function frame(now: number) {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    }

    const onMove = (e: PointerEvent) => {
      const r = cv!.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      if (!mouse.in) mouse.px = mouse.x;
      mouse.in = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= W && mouse.y <= H;
    };
    const onLeave = () => { mouse.in = false; mouse.x = mouse.y = -9999; };
    const onDown = (e: PointerEvent) => {
      const r = cv!.getBoundingClientRect();
      const x = e.clientX - r.left;
      if (e.clientY - r.top > H || x < x0 - 40) return;
      // a wave runs out from the click, both ways
      threads.forEach((th) => {
        const d = Math.abs(th.x - x);
        setTimeout(() => { th.v += (d < 4 ? 1 : Math.sign(th.x - x)) * 160 * Math.exp(-d / 260); }, d * 1.6);
      });
    };

    layout();
    const ro = new ResizeObserver(() => { layout(); if (reduce || mode === "broken") draw(); });
    ro.observe(cv);
    if (reduce || mode === "broken") {
      draw();
    } else {
      const host = cv.closest("[data-loom-host]") ?? cv;
      host.addEventListener("pointermove", onMove as EventListener, { passive: true });
      host.addEventListener("pointerleave", onLeave);
      host.addEventListener("pointerdown", onDown as EventListener);
      // only animate while visible
      const io = new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(frame); }
      });
      io.observe(cv);
      return () => {
        io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf);
        host.removeEventListener("pointermove", onMove as EventListener);
        host.removeEventListener("pointerleave", onLeave);
        host.removeEventListener("pointerdown", onDown as EventListener);
      };
    }
    return () => ro.disconnect();
  }, [mode, from, labels]);

  return (
    <>
      <canvas ref={ref} className={className} aria-hidden="true" />
      {labels && (
        <ul className="sr-only">
          {COMPANIES.map((c) => <li key={c.id}>{t(c.name)}{c.since ? `, ${c.since}` : ""}</li>)}
        </ul>
      )}
    </>
  );
}
