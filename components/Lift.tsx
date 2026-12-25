"use client";
import { useRef } from "react";
import meta from "@/lib/sprite-meta.json";
import { gsap, reduced, useGSAP } from "@/lib/gsap";
import Floaters from "./Floaters";
import Sprite from "./Sprite";

const [px, py, pw, ph] = meta.piece as unknown as number[];
const SEEDS = Array.from({ length: 16 }, (_, i) => ({ x: 12 + ((i * 29) % 76), dark: i % 3 === 0, drop: i % 5 === 4 }));

/** Two real plate states (five pieces, four pieces) plus the cut-out fifth, so nothing is ever drawn twice. */
export default function Lift() {
  const root = useRef<HTMLElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(() => {
    if (reduced()) { gsap.set(".chop", { autoAlpha: 0 }); return; }
    const t = (tl.current = gsap.timeline({ paused: true }));
    const up = () => -root.current!.querySelector<HTMLElement>(".lift-plate")!.offsetHeight * 0.62;
    t.set(".chop", { autoAlpha: 1 })
      .fromTo(".chop-back", { x: "62vw", y: "-70vh", rotation: 34 }, { x: 0, y: 0, rotation: 37, duration: 1.05, ease: "power3.out" }, 0)
      .fromTo(".chop-front", { x: "70vw", y: "-62vh", rotation: 66 }, { x: "2.2vw", y: "1.4vw", rotation: 58, duration: 1.05, ease: "power3.out" }, 0.08)
      .to(".chop-front", { x: 0, y: 0, rotation: 51, duration: 0.3, ease: "power2.in" }, 1.2)
      .to(".grab-piece", { scale: 0.985, duration: 0.12, yoyo: true, repeat: 1 }, 1.45)
      .to(".grab", { y: up, x: "2vw", rotation: -7, duration: 1.35, ease: "power2.inOut" }, 1.65)
      .to(".grab-shadow", { autoAlpha: 0.25, scale: 0.7, duration: 1.35, ease: "power2.inOut" }, 1.65)
      .fromTo(".fall", { y: 0, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, stagger: 0.09 }, 2.1)
      .to(".fall", { y: () => -up() * 1.02, rotation: (i) => i * 97, duration: 0.75, ease: "power2.in", stagger: 0.09 }, 2.1)
      .to(".fall", { autoAlpha: 0, duration: 0.3, stagger: 0.09 }, 2.85)
      .to(".grab", { rotation: 4, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: 1 }, 3.0)
      .to(".grab", { y: 0, x: 0, rotation: 0, duration: 1.25, ease: "power2.inOut" }, 4.8)
      .to(".grab-shadow", { autoAlpha: 1, scale: 1, duration: 1.25, ease: "power2.inOut" }, 4.8)
      .to(".chop-front", { x: "2.2vw", y: "1.4vw", rotation: 58, duration: 0.25 }, 6.1)
      .to(".chop-back", { x: "62vw", y: "-70vh", duration: 0.9, ease: "power3.in" }, 6.3)
      .to(".chop-front", { x: "70vw", y: "-62vh", duration: 0.9, ease: "power3.in" }, 6.3)
      .set(".chop", { autoAlpha: 0 });
    gsap.from(".lift-copy > *", { y: 50, autoAlpha: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 55%" } });
    gsap.fromTo(".lift-sun", { scale: 0.55 }, { scale: 1.1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (t.progress() === 0 || t.progress() === 1) t.restart(); else t.play(); } else t.pause(); }, { threshold: 0.55 });
    io.observe(root.current!.querySelector(".lift-plate")!);
    return () => io.disconnect();
  }, { scope: root });

  return (
    <section ref={root} className="lift" id="lift">
      <i className="lift-sun" aria-hidden />
      <Floaters items={[{ s: "salmon-4", x: 6, y: 74, w: 9, d: 1.2 }, { s: "salmon-7", x: 44, y: 10, w: 8, d: 0.7, r: 20 }, { s: "salmon-8", x: 92, y: 78, w: 10, d: 1.6 }, { s: "salmon-1", x: 97, y: 20, w: 20, d: 2, r: 40, blur: 6 }]} />
      <div className="lift-copy">
        <h2>One piece at a time.</h2>
        <p>Pick it up, turn it over, touch the fish to the soy and never the rice.</p>
        <button className="btn" onClick={() => tl.current?.restart()}>Lift it again</button>
      </div>
      <div className="lift-plate" style={{ aspectRatio: `${meta.plate[0]} / ${meta.plate[1]}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/dishes/salmon-lifted.webp" alt="Salmon nigiri on a black plate, one piece lifted by chopsticks" width={1260} height={978} loading="lazy" />
        <i className="grab-shadow" style={{ left: `${(px + 0.02) * 100}%`, top: `${(py + ph * 0.45) * 100}%`, width: `${pw * 100}%`, height: `${ph * 55}%` }} />
        {SEEDS.map((s, i) => <i key={i} className={`fall ${s.drop ? "drop" : "grain"} ${s.dark ? "dark" : ""}`} style={{ left: `${(px + (pw * s.x) / 100) * 100}%`, top: `${(py + ph * 0.6 - 0.62) * 100}%` }} />)}
        <div className="grab" style={{ left: `${px * 100}%`, top: `${py * 100}%`, width: `${pw * 100}%`, height: `${ph * 100}%` }}>
          <div className="chop chop-back"><Sprite n="stick" /></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="grab-piece" src="/assets/dishes/salmon-piece.webp" alt="" />
          <div className="chop chop-front"><Sprite n="stick" /></div>
        </div>
      </div>
    </section>
  );
}
