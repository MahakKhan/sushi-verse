"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { DISHES } from "@/lib/dishes";
import { Flip, gsap, reduced, useGSAP } from "@/lib/gsap";
import Sprite from "./Sprite";

/** Choosing a dish moves it to the large position with Flip; hovering lifts it and throws its ingredients. */
export default function Collection() {
  const root = useRef<HTMLElement>(null);
  const [feature, setFeature] = useState(5);
  const flip = useRef<Flip.FlipState | null>(null);
  const { contextSafe } = useGSAP(() => {
    if (reduced()) return;
    gsap.from(".co", { y: 110, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".co-grid", start: "top 82%" } });
  }, { scope: root });

  const burst = contextSafe((el: HTMLElement) => {
    if (reduced()) return;
    const s = el.querySelectorAll(".co-bit");
    gsap.killTweensOf(s);
    gsap.fromTo(s, { x: 0, y: 0, scale: 0.2, autoAlpha: 1, rotation: 0 }, {
      x: (i) => Math.cos((i / 8) * 6.28 + 0.4) * el.offsetWidth * 0.58, y: (i) => Math.sin((i / 8) * 6.28 + 0.4) * el.offsetHeight * 0.56,
      scale: 1, rotation: (i) => i * 70 - 200, duration: 0.7, ease: "expo.out",
    });
    gsap.to(s, { y: "+=70", autoAlpha: 0, duration: 0.6, delay: 0.6, ease: "power2.in" });
  });
  const pick = (i: number, el: HTMLElement) => {
    burst(el);
    if (i === feature) return;
    if (!reduced()) flip.current = Flip.getState(root.current!.querySelectorAll(".co"));
    setFeature(i);
  };
  useLayoutEffect(() => {
    if (!flip.current) return;
    Flip.from(flip.current, { duration: 0.95, ease: "power3.inOut", scale: true, stagger: 0.03 });
    flip.current = null;
  }, [feature]);

  let slot = 0;
  return (
    <section ref={root} className="collection" id="collection" aria-label="Chef’s collection">
      <div className="co-grid">
        {DISHES.map((d, i) => {
          const pos = i === feature ? "f" : `p${++slot}`;
          return (
            <button key={d.id} className={`co ${pos}`} aria-pressed={i === feature} style={{ "--c1": d.c[0], "--c2": d.c[1] } as React.CSSProperties} onPointerEnter={(e) => e.pointerType === "mouse" && burst(e.currentTarget)} onClick={(e) => pick(i, e.currentTarget)}>
              <i className="co-sun" aria-hidden />
              {d.sprites.slice(0, 8).map((s, k) => <span key={k} className="co-bit" aria-hidden><Sprite n={`${d.id}-${s}`} /></span>)}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="co-plate" src={`/assets/dishes/${d.id}.webp`} width={1260} height={978} alt="" loading="lazy" />
              <span className="co-name">{d.name.join(" ")}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
