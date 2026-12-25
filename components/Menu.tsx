"use client";
import { useRef } from "react";
import { DISHES } from "@/lib/dishes";
import { gsap, reduced, useGSAP } from "@/lib/gsap";
import { useDish } from "@/lib/store";
import Sprite from "./Sprite";

const SPOTS = [{ x: 8, y: 20, w: 12, d: 1.4 }, { x: 88, y: 16, w: 10, d: 0.6 }, { x: 91, y: 76, w: 17, d: 2.2 }, { x: 47, y: 88, w: 8, d: 1 }, { x: 54, y: 9, w: 7, d: 0.4 }];

/** Pinned sideways gallery. Layouts rotate through three compositions so no two neighbours match. */
export default function Menu() {
  const root = useRef<HTMLElement>(null);
  const { bringToStage } = useDish();
  useGSAP(() => {
    if (reduced()) return;
    const el = root.current!, track = el.querySelector<HTMLElement>(".mn-track")!;
    el.classList.add("pinned");
    const dist = () => track.scrollWidth - window.innerWidth;
    const slide = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${dist() * 0.85}`, pin: true, scrub: 0.5, invalidateOnRefresh: true } });
    gsap.utils.toArray<HTMLElement>(".mn", track).forEach((p) => {
      const st = { trigger: p, containerAnimation: slide, start: "left right", end: "right left", scrub: true } as const;
      gsap.fromTo(p.querySelector(".mn-plate img"), { rotation: 16, xPercent: 14 }, { rotation: -16, xPercent: -14, ease: "none", scrollTrigger: st });
      gsap.fromTo(p.querySelector(".mn-name"), { xPercent: 12 }, { xPercent: -12, ease: "none", scrollTrigger: st });
      p.querySelectorAll<HTMLElement>(".mn-spr").forEach((s, k) =>
        gsap.fromTo(s, { x: 170 * SPOTS[k].d, rotation: -50 }, { x: -170 * SPOTS[k].d, rotation: 60, ease: "none", scrollTrigger: st }));
    });
  }, { scope: root });

  return (
    <section ref={root} className="menu" id="menu" aria-label="The menu">
      <div className="mn-track">
        {DISHES.map((d, i) => (
          <article key={d.id} className={`mn v${i % 3}`} style={{ "--c1": d.c[0], "--c2": d.c[1], "--c3": d.c[2] } as React.CSSProperties}>
            <h2 className="mn-name"><span>{d.name[0]}</span><span>{d.name[1]}</span></h2>
            <i className="mn-sun" aria-hidden />
            <div className="mn-plate">{/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/assets/dishes/${d.id}.webp`} width={1260} height={978} alt={d.name.join(" ")} loading="lazy" /></div>
            {SPOTS.map((s, k) => <div key={k} className="mn-spr" aria-hidden style={{ left: `${s.x}%`, top: `${i % 3 === 1 && k === 1 ? 46 : s.y}%`, width: `${s.w}vmin`, filter: s.d > 2 ? "blur(3px)" : undefined }}><Sprite n={`${d.id}-${d.sprites[(k * 2 + 1) % 12]}`} /></div>)}
            <div className="mn-copy">
              <p>{d.line}</p>
              <button className="btn" onClick={() => bringToStage(i)}>See it on the conveyor</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
