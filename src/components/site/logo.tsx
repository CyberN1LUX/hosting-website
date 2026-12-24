import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

// The CXDENAZ mark in a 100-unit box: a hexagon "node" ring, a core dot and a
// small pointer that turns towards the mouse.
export const LOGO = {
  hex: "M50 12L82.9 31V69L50 88L17.1 69V31Z",
  pointer: "M60 42L77.5 50L60 58Z",
  dot: 7.5,
} as const;

// Keeps a followed angle continuous, so the transition never spins the long way.
function unwrapAngle(prev: number, next: number): number {
  let d = (next - prev) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return prev + d;
}

export function LogoMark({
  size = 36,
  follow = false,
  className,
  title,
}: {
  size?: number;
  follow?: boolean;
  className?: string;
  title?: string;
}) {
  const svg = useRef<SVGSVGElement | null>(null);
  const ptr = useRef<SVGGElement | null>(null);

  useEffect(() => {
    if (!follow) return;
    let raf = 0;
    let deg = -45;
    let px = 0;
    let py = 0;
    const apply = () => {
      raf = 0;
      const el = svg.current;
      const g = ptr.current;
      if (!el || !g) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      if (Math.hypot(px - cx, py - cy) < r.width * 0.3) return;
      deg = unwrapAngle(deg, (Math.atan2(py - cy, px - cx) * 180) / Math.PI);
      g.style.transform = `rotate(${deg.toFixed(1)}deg)`;
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, [follow]);

  return (
    <svg
      ref={svg}
      className={cn("cx-logo", className)}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path className="cx-logo-ring" d={LOGO.hex} stroke="currentColor" strokeWidth="9" strokeLinejoin="round" />
      <circle cx="50" cy="50" r={LOGO.dot} fill="currentColor" />
      <g ref={ptr} className="cx-logo-ptr" style={{ transform: "rotate(-45deg)" }}>
        <path d={LOGO.pointer} fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return <span className={cn("font-display font-extrabold tracking-[-0.01em]", className)}>CXDENAZ</span>;
}
