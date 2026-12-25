"use client";
import { useRef } from "react";
import { gsap, reduced, useGSAP } from "@/lib/gsap";
import Sprite from "./Sprite";

export type Floater = { s: string; x: number; y: number; w: number; d?: number; r?: number; blur?: number };

/** Loose ingredients that bob on their own clock and drift at their own depth as you scroll. */
export default function Floaters({ items }: { items: Floater[] }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = root.current!;
    if (reduced()) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("live", e.isIntersecting));
    io.observe(el);
    gsap.utils.toArray<HTMLElement>(".flt", el).forEach((f, i) => {
      const d = items[i].d ?? 1;
      gsap.fromTo(f, { y: 130 * d, rotation: (items[i].r ?? 0) - 18 * d }, {
        y: -130 * d, rotation: (items[i].r ?? 0) + 18 * d, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
      });
    });
    return () => io.disconnect();
  }, { scope: root });
  return (
    <div ref={root} className="floaters" aria-hidden>
      {items.map((f, i) => (
        <div key={i} className="flt" style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.w}vmin`, filter: f.blur ? `blur(${f.blur}px)` : undefined }}>
          <Sprite n={f.s} style={{ animationDuration: `${5 + (i % 4) * 1.3}s`, animationDelay: `${-i * 0.9}s` }} />
        </div>
      ))}
    </div>
  );
}
