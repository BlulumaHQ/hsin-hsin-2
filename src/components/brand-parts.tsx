// Kingsgate brand pieces: animated logo, first-visit loader, logo-mark motifs, mouse motion helpers.
// Brand parts library: animated header logo, loaders, logo-motif backgrounds, mouse motion.
// Needs brand assets in images-src: brand-mark(.png/-light/-mask), brand-word(-light); "crown" variant also needs brand-crown/brand-body (top part of the mark split off).
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import gsap from "gsap";
import { SITE_NAME } from "@/lib/site";

const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- animated header logo ----------
   crown: the crown drops onto the K with a small bounce, wordmark wipes in.
   sweep: a light sweep runs across the mark and wordmark on load and on hover. */
export function AnimatedLogo({ variant, light = true, className = "", play = true }: { variant: "crown" | "sweep"; light?: boolean; className?: string; play?: boolean }) {
  const root = useRef<HTMLSpanElement>(null);
  const sfx = light ? "-light" : "";
  const run = () => {
    const el = root.current;
    if (!el || reduce()) return;
    const crown = el.querySelector("[data-crown]"), word = el.querySelector("[data-word]"), shine = el.querySelectorAll("[data-shine]");
    const tl = gsap.timeline();
    if (variant === "crown") {
      tl.fromTo(crown, { y: -26, rotate: -14, autoAlpha: 0 }, { y: 0, rotate: 0, autoAlpha: 1, duration: 0.7, ease: "bounce.out" })
        .fromTo(word, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.8, ease: "power3.inOut" }, "-=0.35");
    } else {
      tl.fromTo(shine, { xPercent: -160 }, { xPercent: 260, duration: 1.1, ease: "power2.inOut", stagger: 0.15 });
    }
  };
  useEffect(() => { if (play) { const t = setTimeout(run, 150); return () => clearTimeout(t); } }, [play]); // eslint-disable-line react-hooks/exhaustive-deps
  const shineStyle: CSSProperties = { background: "linear-gradient(100deg, transparent 0%, rgba(255,255,255,.75) 50%, transparent 100%)", mixBlendMode: "overlay" };
  return (
    <span ref={root} onMouseEnter={variant === "sweep" ? run : undefined} className={`relative inline-flex items-center gap-3 ${className}`}>
      <span className="relative h-full shrink-0 overflow-hidden" style={{ aspectRatio: "340 / 290" }}>
        <img src={`/images/brand-body${sfx}.png`} alt="" className="absolute inset-0 h-full w-full object-contain" draggable={false} />
        <img data-crown src={`/images/brand-crown${sfx}.png`} alt="" className="absolute left-0 top-0 w-full" style={{ height: `${(49 / 290) * 100}%` }} draggable={false} />
        {variant === "sweep" && <span data-shine className="pointer-events-none absolute inset-y-0 w-1/2" style={shineStyle} />}
      </span>
      <span className="relative h-[64%] overflow-hidden">
        <img data-word src={`/images/brand-word${sfx}.png`} alt={SITE_NAME} className="h-full w-auto" draggable={false} />
        {variant === "sweep" && <span data-shine className="pointer-events-none absolute inset-y-0 w-1/3" style={shineStyle} />}
      </span>
    </span>
  );
}

/* ---------- first-visit loader (session only, max ~1.6s, skipped with reduced motion) ---------- */
export function Loader({ variant, bg, accent }: { variant: "curtain" | "blueprint"; bg: string; accent: string }) {
  const [show, setShow] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("kgr-loaded") === "1"; sessionStorage.setItem("kgr-loaded", "1"); } catch { /* storage blocked */ }
    if (seen || reduce()) { setShow(false); return; }
    const el = root.current!;
    const tl = gsap.timeline({ onComplete: () => setShow(false) });
    if (variant === "curtain") {
      tl.fromTo(el.querySelector("[data-mark]"), { scale: 0.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: "expo.out" })
        .fromTo(el.querySelector("[data-bar]"), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, "-=0.2")
        .to(el.querySelector("[data-inner]"), { autoAlpha: 0, y: -20, duration: 0.3 })
        .to(el, { yPercent: -100, duration: 0.8, ease: "expo.inOut" });
    } else {
      tl.fromTo(el.querySelectorAll("[data-line]"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.out", stagger: 0.06 })
        .fromTo(el.querySelector("[data-mark]"), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.4 }, "-=0.3")
        .to(el.querySelector("[data-inner]"), { autoAlpha: 0, duration: 0.25 }, "+=0.2")
        .to(el.querySelectorAll("[data-half]"), { yPercent: (i: number) => (i === 0 ? -100 : 100), duration: 0.75, ease: "expo.inOut" });
    }
    return () => { tl.kill(); };
  }, [variant]);
  if (!show) return null;
  return (
    <div ref={root} aria-hidden className="fixed inset-0 z-[100]" style={{ background: variant === "curtain" ? bg : "transparent" }}>
      {variant === "blueprint" && (
        <>
          <div data-half className="absolute inset-x-0 top-0 h-1/2" style={{ background: bg }} />
          <div data-half className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: bg }} />
        </>
      )}
      <div data-inner className="absolute inset-0 grid place-items-center">
        {variant === "blueprint" && Array.from({ length: 6 }).map((_, i) => (
          <span key={i} data-line className="absolute left-0 h-px w-full origin-left" style={{ top: `${20 + i * 12}%`, background: `${accent}55` }} />
        ))}
        <div className="flex flex-col items-center gap-5">
          <img data-mark src="/images/brand-mark-light.png" alt="" className="h-24 w-auto" />
          {variant === "curtain" && <span className="block h-[2px] w-40 overflow-hidden" style={{ background: `${accent}33` }}><span data-bar className="block h-full w-full origin-left" style={{ background: accent }} /></span>}
        </div>
      </div>
    </div>
  );
}

/* ---------- logo-mark motifs ---------- */
const maskStyle = (size: string, repeat = "no-repeat"): CSSProperties => ({
  WebkitMaskImage: "url(/images/brand-mark-mask.png)", maskImage: "url(/images/brand-mark-mask.png)",
  WebkitMaskSize: size, maskSize: size, WebkitMaskRepeat: repeat, maskRepeat: repeat,
  WebkitMaskPosition: "center", maskPosition: "center",
});

/** Repeating tile of the lion-K mark, staggered, very low opacity. */
export function MarkPattern({ color, opacity = 0.06, size = 120 }: { color: string; opacity?: number; size?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity }}>
      <div className="absolute inset-0" style={{ ...maskStyle(`${size}px auto`, "repeat"), background: color, WebkitMaskPosition: "0 0", maskPosition: "0 0" }} />
      <div className="absolute inset-0" style={{ ...maskStyle(`${size}px auto`, "repeat"), background: color, transform: `translate(${size * 0.75}px, ${size * 0.6}px)` }} />
    </div>
  );
}

/** One giant mark bleeding off an edge, follows the mouse slightly (parallax). */
export function GiantMark({ color, opacity = 0.07, side = "right", follow = true }: { color: string; opacity?: number; side?: "left" | "right"; follow?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !follow || reduce() || window.innerWidth < 1024) return;
    const host = el.parentElement!;
    const x = gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" });
    const move = (e: PointerEvent) => { const r = host.getBoundingClientRect(); x(((e.clientX - r.left) / r.width - 0.5) * 40); y(((e.clientY - r.top) / r.height - 0.5) * 30); };
    host.addEventListener("pointermove", move);
    return () => host.removeEventListener("pointermove", move);
  }, [follow]);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute top-1/2 h-[min(720px,90%)] w-[min(840px,70vw)] -translate-y-1/2" style={{ [side]: "-12%", opacity, background: color, ...maskStyle("contain") } as CSSProperties} />
  );
}

/** Small mark used in place of bullets/numbers. */
export function MarkBullet({ color, size = 18 }: { color: string; size?: number }) {
  return <span aria-hidden className="inline-block shrink-0" style={{ width: size, height: size * (290 / 340), background: color, ...maskStyle("contain") }} />;
}

/* ---------- mouse motion helpers ---------- */
/** Magnetic pull on buttons/links inside the wrapper. */
export function Magnetic({ children, strength = 0.3, block = false }: { children: ReactNode; strength?: number; block?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce() || window.matchMedia("(pointer: coarse)").matches) return;
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); x((e.clientX - (r.left + r.width / 2)) * strength); y((e.clientY - (r.top + r.height / 2)) * strength); };
    const leave = () => { x(0); y(0); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [strength]);
  return <span ref={ref} className={block ? "block" : "inline-block"}>{children}</span>;
}

/** 3D tilt on hover (cards / project tiles). */
export function Tilt({ children, className = "", max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce() || window.matchMedia("(pointer: coarse)").matches) return;
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3" }), ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3" });
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * max * 2); rx(-((e.clientY - r.top) / r.height - 0.5) * max * 2); };
    const leave = () => { rx(0); ry(0); };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [max]);
  return <div ref={ref} className={className} style={{ transformStyle: "preserve-3d" }}>{children}</div>;
}

/** Real-photo parallax band: the photo moves slower than the page. */
export function ParallaxPhoto({ src, alt, className = "", children }: { src: string; alt: string; className?: string; children?: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null), img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const w = wrap.current, i = img.current;
    if (!w || !i || reduce()) return;
    let raf = 0;
    const tick = () => {
      const r = w.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom > 0 && r.top < vh) { const p = (r.top + r.height / 2 - vh / 2) / vh; i.style.transform = `translate3d(0, ${p * -18}%, 0) scale(1.25)`; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div ref={wrap} className={`relative overflow-hidden ${className}`}>
      <img ref={img} src={src} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ transform: "scale(1.25)" }} />
      {children}
    </div>
  );
}
