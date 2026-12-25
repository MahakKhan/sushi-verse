"use client";
import { useRef } from "react";
import { DISHES } from "@/lib/dishes";
import { gsap, isSmall, reduced, useGSAP } from "@/lib/gsap";
import Floaters from "./Floaters";
import Sprite from "./Sprite";

export default function Finale() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = root.current!, plates = gsap.utils.toArray<HTMLElement>(".fi-plate", el), table = el.querySelector<HTMLElement>(".fi-table")!;
    const o = { a: 0, k: reduced() ? 0 : 1 };
    // Same projection as the conveyor: plates slide in along spirals and settle around the table.
    const place = () => {
      const w = table.offsetWidth, h = table.offsetHeight;
      plates.forEach((p, i) => {
        const a = ((i + 0.5) / 6) * Math.PI * 2 + o.a, d = (Math.cos(a) + 1) / 2, far = 1 + o.k * (1.7 + (i % 3) * 0.35);
        p.style.transform = `translate3d(${w / 2 + Math.sin(a) * w * 0.345 * far}px,${h * 0.47 + Math.cos(a) * h * 0.31 * far}px,0) translate(-50%,-50%) scale(${0.72 + d * 0.34}) rotate(${o.k * (i % 2 ? 70 : -70)}deg)`;
        p.style.zIndex = String(Math.round(d * 10));
      });
    };
    place();
    const ro = new ResizeObserver(place); ro.observe(table);
    if (reduced()) return () => ro.disconnect();
    const small = isSmall();
    gsap.timeline({ defaults: { ease: "power2.out" }, scrollTrigger: { trigger: el, start: "top top", end: "+=220%", pin: true, scrub: 0.6 } })
      .fromTo(".fi-table", { scale: 0.55, yPercent: 40 }, { scale: 1, yPercent: 0, duration: 1 }, 0)
      .fromTo(o, { k: 1, a: -1.9 }, { k: 0, a: 0, duration: 1.6, onUpdate: place }, 0.1)
      .fromTo(".fi-ribbon", { xPercent: -130 }, { xPercent: 130, duration: 1.7, ease: "none" }, 0.2)
      .fromTo(".fi-stick", { x: small ? 200 : 600, y: -500, autoAlpha: 0 }, { x: 0, y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08 }, 1.1)
      .fromTo(".fi-title .clip > *", { yPercent: 112 }, { yPercent: 0, duration: 0.7, stagger: 0.14 }, 1)
      .to(o, { a: 0.5, duration: 0.8, ease: "none", onUpdate: place }, 1.75);
    return () => ro.disconnect();
  }, { scope: root });
  return (
    <section ref={root} className="finale" id="finale">
      <Floaters items={[{ s: "tuna-5", x: 7, y: 30, w: 12 }, { s: "dragon-3", x: 94, y: 40, w: 13, d: 1.4 }, { s: "tempura-2", x: 95, y: 82, w: 18, d: 2, blur: 3 }, { s: "tokyo-8", x: 4, y: 84, w: 17, d: 1.8, blur: 2 }, { s: "tokyo-9", x: 24, y: 12, w: 5, d: 0.6 }, { s: "salmon-7", x: 77, y: 9, w: 6, d: 0.7 }]} />
      <h2 className="fi-title"><span className="clip"><span>Six dishes.</span></span><span className="clip"><span>One extraordinary experience.</span></span></h2>
      <div className="fi-table">
        <i className="fi-top" aria-hidden />
        <div className="fi-sticks" aria-hidden><Sprite n="stick" className="fi-stick" /><Sprite n="stick" className="fi-stick b" /></div>
        {DISHES.map((d) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={d.id} className="fi-plate" src={`/assets/dishes/${d.id}.webp`} width={1260} height={978} alt={d.name.join(" ")} loading="lazy" />
        ))}
      </div>
      <Sprite n="ribbon" className="fi-ribbon" />
    </section>
  );
}
