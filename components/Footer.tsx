"use client";
import { useRef } from "react";
import { DISHES } from "@/lib/dishes";
import { gsap, reduced, useGSAP } from "@/lib/gsap";
import { useDish } from "@/lib/store";
import { scrollToId } from "@/lib/scroll";
import Floaters from "./Floaters";

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const { bringToStage } = useDish();
  useGSAP(() => {
    if (reduced()) return;
    const st = { trigger: root.current, start: "top 85%", end: "bottom bottom", scrub: 0.5 };
    gsap.from(".ft-sun", { yPercent: 70, scale: 0.7, ease: "none", scrollTrigger: st });
    gsap.from(".ft-word .ch", { yPercent: 120, stagger: 0.06, ease: "power3.out", scrollTrigger: st });
  }, { scope: root });
  return (
    <footer ref={root} className="footer">
      <i className="ft-sun" aria-hidden />
      <Floaters items={[{ s: "salmon-2", x: 12, y: 30, w: 12 }, { s: "tuna-4", x: 30, y: 16, w: 7, d: 0.6 }, { s: "dragon-1", x: 86, y: 34, w: 13, d: 1.3 }, { s: "tempura-1", x: 70, y: 13, w: 12, d: 0.9 }, { s: "midnight-3", x: 95, y: 74, w: 15, d: 1.8, blur: 2 }, { s: "tokyo-7", x: 3, y: 72, w: 14, d: 1.7, blur: 2 }, { s: "tokyo-9", x: 55, y: 26, w: 4, d: 0.5 }]} />
      <nav aria-label="Dishes">{DISHES.map((d, i) => <button key={d.id} onClick={() => bringToStage(i)}>{d.name.join(" ")}</button>)}</nav>
      <p className="ft-word" aria-label="Sushi Verse">{["Sushi", "Verse"].map((w) => <span key={w} className="wd" aria-hidden>{[...w].map((c, k) => <span key={k} className="clip"><span className="ch">{c}</span></span>)}</span>)}</p>
      <div className="ft-end"><p>A fictional restaurant, made as a design concept.</p><button onClick={() => scrollToId("top")}>Back to the conveyor</button></div>
    </footer>
  );
}
