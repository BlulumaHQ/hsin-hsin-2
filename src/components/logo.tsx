import { H_VIEWBOX, H_ZH_TRANSFORM, LOGO_BRONZE, MARK, WORD, ZH } from "@/lib/logo-paths";

// The client's own horizontal lockup (mark + HSIN HSIN, then 欣欣企業), built from the paths of
// their logo file. Never redrawn. The four bars rise like warp threads, HSIN HSIN wipes in,
// 欣欣企業 slides in; on hover the bars are plucked.
export function Logo({ className = "", zhColor = "#fff", label = "HSIN HSIN 欣欣企業" }: { className?: string; zhColor?: string; label?: string }) {
  return (
    <svg className={`lg ${className}`} viewBox={H_VIEWBOX} role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
      <g fill={LOGO_BRONZE}>
        {MARK.map((d, i) => <path key={i} className="bar" d={d} />)}
      </g>
      <g className="word" fill={LOGO_BRONZE}>
        {WORD.map((d, i) => <path key={i} d={d} />)}
      </g>
      <g className="zhw" fill={zhColor}>
        <g transform={H_ZH_TRANSFORM}>{ZH.map((d, i) => <path key={i} d={d} />)}</g>
      </g>
    </svg>
  );
}

/** Just the four bars (single colour, inherits currentColor). */
export function Mark({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="311 180 458 519" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
      {MARK.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}
