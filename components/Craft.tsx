"use client";
import { useRef } from "react";
import { gsap, reduced, useGSAP } from "@/lib/gsap";

const SCENES = [
  { id: "slicing", word: "Cut", line: "One pull of the blade, never a saw.", alt: "Hands slicing salmon with a long knife", pos: "60% 50%" },
  { id: "rice", word: "Season", line: "Vinegar goes in while the rice still steams.", alt: "Steaming rice folded in a cypress tub", pos: "50% 50%" },
  { id: "rolling", word: "Roll", line: "Firm enough to hold, loose enough to breathe.", alt: "Hands rolling maki in a bamboo mat", pos: "62% 50%" },
  { id: "tempura", word: "Fry", line: "Ninety seconds, then straight out of the oil.", alt: "Shrimp tempura lifted from hot oil", pos: "50% 50%" },
  { id: "plating", word: "Place", line: "The last flower is as deliberate as the first cut.", alt: "Tweezers placing a flower on sashimi", pos: "60% 50%" },
];
// Each cut gets a mask that belongs to it: a sun, a rolling mat, rising oil, a round plate.
const MASKS: [string, string][] = [
  ["", ""],
  ["circle(0% at 50% 58%)", "circle(78% at 50% 58%)"],
  ["inset(0% 0% 0% 100%)", "inset(0% 0% 0% 0%)"],
  ["polygon(0% 100%, 50% 100%, 100% 100%, 100% 100%, 0% 100%)", "polygon(0% 0%, 50% -12%, 100% 0%, 100% 100%, 0% 100%)"],
  ["ellipse(0% 0% at 62% 62%)", "ellipse(95% 95% at 62% 62%)"],
];

export default function Craft() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    const el = root.current!;
    el.classList.add("pinned");
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: `+=${SCENES.length * 85}%`, pin: true, scrub: 0.4 } });
    const s = gsap.utils.toArray<HTMLElement>(".cr", el);
    s.forEach((c, i) => {
      const at = i * 1.2;
      if (i) tl.fromTo(c, { clipPath: MASKS[i][0] }, { clipPath: MASKS[i][1], duration: 0.7, ease: "power1.inOut" }, at - 0.5);
      tl.fromTo(c.querySelector("img"), { scale: 1.28, yPercent: 3 }, { scale: 1, yPercent: -3, duration: 1.9 }, Math.max(0, at - 0.5))
        .fromTo(c.querySelectorAll(".clip > *"), { yPercent: i ? 115 : 0 }, { yPercent: 0, duration: 0.35, stagger: 0.05, ease: "power3.out" }, Math.max(0, at - 0.12));
      if (i < s.length - 1) tl.to(c.querySelector(".cr-text"), { yPercent: -50, autoAlpha: 0, duration: 0.35 }, at + 0.72);
    });
    tl.to({}, { duration: 0.35 });
  }, { scope: root });

  return (
    <section ref={root} className="craft" id="craft" aria-label="How the kitchen works">
      {SCENES.map((s) => (
        <figure key={s.id} className="cr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/assets/backgrounds/${s.id}.webp`} srcSet={`/assets/backgrounds/${s.id}-sm.webp 960w, /assets/backgrounds/${s.id}.webp 1920w`} sizes="100vw" alt={s.alt} width={1920} height={1079} loading="lazy" style={{ objectPosition: s.pos }} />
          <figcaption className="cr-text">
            <h2 className="clip"><span>{s.word}</span></h2>
            <p className="clip"><span>{s.line}</span></p>
          </figcaption>
        </figure>
      ))}
    </section>
  );
}
