"use client";
import { useRef } from "react";
import { gsap, isSmall, reduced, useGSAP } from "@/lib/gsap";
import Sprite from "./Sprite";

const r2 = (v: number) => Math.round(v * 100) / 100;
const RICE = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  return { s: i % 3 ? "salmon-3" : "salmon-9", dx: Math.cos(a) * (46 + (i % 3) * 9), dy: Math.sin(a) * (40 + (i % 4) * 8), x: r2(50 + Math.cos(a * 2) * 24), y: r2(62 + Math.sin(a * 3) * 9), r: i * 47 };
});
const SEEDS = Array.from({ length: 30 }, (_, i) => ({ x: r2(24 + ((i * 17.3) % 50)), y: r2(25 + ((i * 7.9) % 17) + ((i * 17.3) % 50) * 0.13), r: (i * 53) % 180, dark: i % 2 === 0 }));
const STEPS = [["Shari", "warm rice, pressed twice"], ["Wasabi", "a fingertip, hidden"], ["Sake", "salmon, cut on the bias"], ["Goma", "toasted sesame"], ["Negi", "scallion, last of all"]];

/** Scrubbed by scroll: forwards gathers the nigiri, backwards takes it apart, and it holds still when you do. */
export default function Assembly() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) { gsap.set(".as-loose", { autoAlpha: 0 }); return; }
    const vw = window.innerWidth / 100, vh = window.innerHeight / 100, k = isSmall() ? 0.8 : 1;
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: root.current, start: "top top", end: "+=320%", pin: true, scrub: 0.5, invalidateOnRefresh: true } });
    const step = (i: number, at: number) => tl.fromTo(`.as-step:nth-child(${i + 1})`, { opacity: 0.22 }, { opacity: 1, duration: 0.3 }, at).fromTo(`.as-step:nth-child(${i + 1}) b`, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: "none" }, at);
    tl.fromTo(".as-word", { xPercent: (i) => (i % 2 ? 9 : -9) }, { xPercent: (i) => (i % 2 ? -5 : 5), duration: 6, ease: "none" }, 0);
    step(0, 0);
    tl.fromTo(".as-loose", { x: (i) => RICE[i].dx * vw * k, y: (i) => RICE[i].dy * vh, rotation: (i) => RICE[i].r, scale: 1.15 }, { x: 0, y: 0, rotation: 0, scale: 0.8, duration: 1.1, stagger: { amount: 0.25 } }, 0)
      .fromTo(".as-rice", { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: 0.35 }, 1.05)
      .to(".as-loose", { autoAlpha: 0, duration: 0.25 }, 1.15);
    step(1, 1.4);
    tl.fromTo(".as-wasabi", { x: -60 * vw, y: -20 * vh, rotation: -160, autoAlpha: 0 }, { x: 0, y: 0, rotation: -8, autoAlpha: 1, duration: 0.9 }, 1.4);
    step(2, 2.4);
    tl.fromTo(".as-fish", { y: -95 * vh, x: 14 * vw, rotation: 34 }, { y: 0, x: 0, rotation: 0, duration: 1.05, ease: "power2.out" }, 2.4)
      .to(".as-rice, .as-wasabi", { scaleY: 0.965, transformOrigin: "50% 100%", duration: 0.15, yoyo: true, repeat: 1 }, 3.3);
    step(3, 3.5);
    tl.fromTo(".as-seed", { y: -80 * vh, x: (i) => ((i % 7) - 3) * 5 * vw, rotation: (i) => SEEDS[i].r + 400, autoAlpha: 0 }, { y: 0, x: 0, rotation: (i) => SEEDS[i].r, autoAlpha: 1, duration: 0.6, ease: "power1.in", stagger: { amount: 0.4 } }, 3.5);
    step(4, 4.5);
    tl.fromTo(".as-negi", { y: -90 * vh, x: (i) => (i - 1) * 18 * vw, rotation: (i) => 300 - i * 170 }, { y: 0, x: 0, rotation: (i) => i * 40, duration: 0.85, ease: "power2.in", stagger: 0.12 }, 4.5)
      .fromTo(".as-stack", { rotation: 0 }, { rotation: -3, scale: 1.05, duration: 0.5 }, 5.6);
  }, { scope: root });

  return (
    <section ref={root} className="assembly" id="assembly">
      <h2 aria-label="Precision in every layer">
        <span className="as-word" aria-hidden>Precision</span><span className="as-word" aria-hidden>in every</span><span className="as-word" aria-hidden>layer</span>
      </h2>
      <div className="as-stack" aria-hidden>
        <i className="as-shadow" />
        {RICE.map((r, i) => <Sprite key={i} n={r.s} className="as-loose" style={{ left: `${r.x}%`, top: `${r.y}%` }} />)}
        <Sprite n="rice" className="as-rice" />
        <Sprite n="tuna-9" className="as-wasabi" />
        <Sprite n="salmon" className="as-fish" />
        {SEEDS.map((s, i) => <i key={i} className={`as-seed grain ${s.dark ? "dark" : ""}`} style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${s.r}deg` }} />)}
        {[0, 1, 2].map((i) => <Sprite key={i} n="salmon-8" className={`as-negi n${i}`} />)}
      </div>
      <ol className="as-steps">{STEPS.map(([a, b]) => <li key={a} className="as-step"><strong>{a}</strong><span>{b}</span><b /></li>)}</ol>
    </section>
  );
}
