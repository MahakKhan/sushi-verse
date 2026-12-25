"use client";
import { useRef, useState } from "react";
import { gsap, reduced, useGSAP } from "@/lib/gsap";
import { useDish } from "@/lib/store";
import { lockScroll } from "@/lib/scroll";
import Sprite from "./Sprite";

const GRAINS = Array.from({ length: 34 }, (_, i) => ({ x: (i * 37.7) % 100, w: 5 + (i % 4) * 2, r: (i * 71) % 180 }));

/** 2.6 second opening: rising sun, floating nigiri, chopsticks, falling rice, then a soy sauce wipe. */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const { setReady } = useDish();
  const [gone, setGone] = useState(false);

  useGSAP((_, contextSafe) => {
    if (reduced()) { setReady(true); setGone(true); return; }
    window.scrollTo(0, 0);
    lockScroll(true);
    const path = root.current!.querySelector("path")!;
    const o = { front: -14, back: -14 };
    // Two wavy edges give the sauce a thick, uneven body instead of a flat wipe.
    const edge = (x: number, up: boolean) => {
      let d = "";
      for (let i = 0; i <= 10; i++) {
        const y = up ? 100 - i * 10 : i * 10;
        d += ` L ${x + Math.sin(y * 0.09 + x * 0.05) * 5 + Math.sin(y * 0.23) * 2.4} ${y}`;
      }
      return d;
    };
    const draw = () => path.setAttribute("d", `M ${o.back} 0 ${edge(o.back, false)} L ${o.front} 100 ${edge(o.front, true)} Z`);
    draw();
    const done = contextSafe!(() => { lockScroll(false); setGone(true); });
    const tl = gsap.timeline({ onComplete: done });
    tl.fromTo(".ld-sun", { yPercent: 115, scale: 0.7 }, { yPercent: 0, scale: 1, duration: 1.3, ease: "expo.out" }, 0)
      .fromTo(".ld-nigiri", { y: "46vh", rotation: -26 }, { y: 0, rotation: -6, duration: 1.25, ease: "expo.out" }, 0.15)
      .fromTo(".ld-a", { x: "40vw", y: "-60vh", rotation: 58 }, { x: 0, y: 0, rotation: 40, duration: 0.95, ease: "power3.out" }, 0.45)
      .fromTo(".ld-b", { x: "48vw", y: "-52vh", rotation: 28 }, { x: 0, y: 0, rotation: 48, duration: 0.95, ease: "power3.out" }, 0.5)
      .fromTo(".ld-grain", { y: "-20vh", rotation: (i) => GRAINS[i].r }, { y: "118vh", rotation: (i) => GRAINS[i].r + 260, duration: 1.7, ease: "none", stagger: { each: 0.03, from: "random" } }, 0)
      .to(".ld-hold", { y: "-7vh", duration: 0.55, ease: "power2.inOut" }, 1.4)
      .to(o, { front: 114, duration: 0.75, ease: "power2.in", onUpdate: draw }, 1.6)
      .set(".ld-scene", { autoAlpha: 0 }, 2.35)
      .call(() => setReady(true), [], 2.3)
      .to(o, { back: 114, duration: 0.7, ease: "power2.out", onUpdate: draw }, 2.35);
    return () => lockScroll(false);
  }, { scope: root });

  if (gone) return null;
  return (
    <div ref={root} className="loader" aria-hidden>
      <div className="ld-scene">
        <div className="ld-sun" />
        {GRAINS.map((g, i) => <i key={i} className="ld-grain grain" style={{ left: `${g.x}%`, width: g.w }} />)}
        <div className="ld-hold">
          <div className="ld-stick ld-b"><Sprite n="stick" eager /></div>
          <div className="ld-nigiri"><Sprite n="nigiri" eager /></div>
          <div className="ld-stick ld-a"><Sprite n="stick" eager /></div>
        </div>
      </div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs><linearGradient id="soy" x1="0" x2="1"><stop offset="0" stopColor="#6b2c0c" /><stop offset=".08" stopColor="#220c04" /><stop offset=".9" stopColor="#170803" /><stop offset="1" stopColor="#8a3d10" /></linearGradient></defs>
        <path fill="url(#soy)" />
      </svg>
    </div>
  );
}
