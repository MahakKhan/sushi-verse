"use client";
import { useRef, useState } from "react";
import { gsap, reduced, useGSAP } from "@/lib/gsap";
import Sprite, { spriteSrc } from "./Sprite";

type Bit = { s: string; x: number; y: number; w: number; r?: number };
type Ing = { id: string; label: string; icon: string; kind: "base" | "fill" | "top"; bits: Bit[]; face?: string };
const row = (s: string, y: number, w: number, n = 4, r = 0): Bit[] => Array.from({ length: n }, (_, i) => ({ s, x: 50 + (i - (n - 1) / 2) * (56 / n), y: y + (i % 2 ? 1 : -1), w, r: r + (i % 2 ? 7 : -5) }));

const INGS: Ing[] = [
  { id: "nori", label: "Nori", icon: "dragon-6", kind: "base", bits: [] },
  { id: "rice", label: "Rice", icon: "dragon-7", kind: "base", bits: [...row("salmon-3", 40, 19, 4), ...row("salmon-3", 54, 19, 4, 40), ...row("salmon-3", 67, 19, 4, 90)] },
  { id: "salmon", label: "Salmon", icon: "salmon-1", kind: "fill", bits: row("salmon-1", 47, 17), face: "midnight-4" },
  { id: "tuna", label: "Tuna", icon: "tuna-1", kind: "fill", bits: row("tuna-1", 60, 17), face: "tuna-2" },
  { id: "avocado", label: "Avocado", icon: "dragon-2", kind: "fill", bits: row("midnight-9", 54, 16), face: "midnight-5" },
  { id: "cucumber", label: "Cucumber", icon: "dragon-4", kind: "fill", bits: row("dragon-4", 66, 11, 5), face: "dragon-4" },
  { id: "shrimp", label: "Shrimp", icon: "tempura-3", kind: "fill", bits: row("tempura-3", 41, 13), face: "tempura-3" },
  { id: "sesame", label: "Sesame", icon: "dragon-9", kind: "top", bits: row("dragon-9", 54, 15, 4) },
  { id: "scallion", label: "Scallion", icon: "salmon-4", kind: "top", bits: row("salmon-4", 50, 10, 4) },
  { id: "crunch", label: "Tempura crunch", icon: "tempura-4", kind: "top", bits: row("tempura-4", 58, 12, 4) },
];
const by = (id: string) => INGS.find((i) => i.id === id)!;

/** A maki slice drawn from exactly what was picked: nori or rice outside, the chosen fillings inside. */
function Slice({ picks }: { picks: string[] }) {
  const fills = picks.filter((p) => by(p).kind === "fill"), nori = picks.includes("nori");
  const spots = [[[50, 50]], [[36, 50], [64, 50]], [[50, 35], [35, 62], [65, 62]], [[36, 36], [64, 36], [36, 64], [64, 64]], [[50, 28], [28, 46], [72, 46], [37, 71], [63, 71]]][Math.max(0, fills.length - 1)];
  const size = [58, 40, 37, 34, 31][Math.max(0, fills.length - 1)];
  return (
    <div className={`slice ${nori ? "" : "uramaki"}`}>
      <i className="slice-wall" /><div className="slice-face"><i className="slice-rice" />
        {fills.map((f, i) => <Sprite key={f} n={by(f).face!} eager style={{ left: `${spots[i][0]}%`, top: `${spots[i][1]}%`, width: `${size}%`, rotate: `${i * 40 - 20}deg` }} />)}
        {picks.includes("sesame") && <Sprite n="dragon-9" eager className="slice-top" />}
        {picks.includes("scallion") && <Sprite n="salmon-4" eager className="slice-negi" />}
        {picks.includes("crunch") && <Sprite n="tempura-4" eager className="slice-crunch" />}
      </div>
    </div>
  );
}

export default function Builder() {
  const root = useRef<HTMLElement>(null);
  const [picks, setPicks] = useState<string[]>([]);
  const [rolled, setRolled] = useState(false);
  const busy = useRef(false);
  const { contextSafe } = useGSAP({ scope: root });

  const fills = picks.filter((p) => by(p).kind === "fill").length;
  const can = picks.includes("rice") && fills > 0;
  const hint = rolled ? `Your roll: ${picks.map((p) => by(p).label.toLowerCase()).join(", ")}.`
    : !picks.length ? "Start with nori and rice, or go straight to the fish."
    : !picks.includes("rice") ? "Add rice so it holds together."
    : !fills ? "Now choose a filling." : fills === 5 ? "That is every filling. Time to roll." : "Keep adding, or roll it.";

  const add = contextSafe((id: string, btn: HTMLElement) => {
    if (rolled || busy.current) return;
    if (picks.includes(id)) { setPicks((p) => p.filter((x) => x !== id)); return; }
    setPicks((p) => [...p, id]);
    if (reduced()) return;
    // The chosen ingredient flies a curved path from its button to the board; its pieces land as it arrives.
    const a = btn.querySelector("img")!.getBoundingClientRect(), b = root.current!.querySelector(".bd")!.getBoundingClientRect();
    const fly = document.createElement("img");
    fly.src = spriteSrc(by(id).icon); fly.alt = ""; fly.className = "fly";
    Object.assign(fly.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px` });
    document.body.appendChild(fly);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * 0.52 - (a.top + a.height / 2);
    gsap.timeline({ onComplete: () => fly.remove() })
      .to(fly, { duration: 0.75, ease: "power2.inOut", rotation: dx > 0 ? 220 : -220, scale: 2.1, motionPath: { path: [{ x: dx * 0.25, y: Math.min(dy, 0) - 190 }, { x: dx * 0.75, y: dy - 170 }, { x: dx, y: dy }], curviness: 1.3 } })
      .to(fly, { autoAlpha: 0, scale: 2.6, duration: 0.15 });
    requestAnimationFrame(() => gsap.from(root.current!.querySelectorAll(`[data-ing="${id}"]`), { scale: 0, autoAlpha: 0, rotation: "+=90", duration: 0.5, delay: 0.62, stagger: 0.035, ease: "back.out(1.7)" }));
  });

  const roll = contextSafe(() => {
    if (!can || busy.current) return;
    if (reduced()) { setRolled(true); return; }
    busy.current = true;
    gsap.timeline()
      .to(".bd-lay", { scaleY: 0.2, yPercent: 6, duration: 0.65, ease: "power3.in" })
      .to(".bd-mat", { scaleY: 0.3, duration: 0.65, ease: "power3.in" }, 0)
      .to(".bd-lay, .bd-mat", { rotation: 3, x: 16, duration: 0.09, yoyo: true, repeat: 5 })
      .to(".bd-lay, .bd-mat", { autoAlpha: 0, scaleX: 0.7, duration: 0.25 })
      .call(() => { setRolled(true); requestAnimationFrame(() => requestAnimationFrame(reveal)); });
  });
  const reveal = contextSafe(() => {
    gsap.timeline({ onComplete: () => { busy.current = false; } })
      .from(".bd-out .plate-img", { y: 120, autoAlpha: 0, scale: 0.8, duration: 0.7, ease: "power3.out" })
      .from(".slice", { y: -260, autoAlpha: 0, rotation: (i) => i * 40 - 60, duration: 0.6, stagger: 0.09, ease: "bounce.out" }, 0.25)
      .from(".bd-seed", { y: -320, autoAlpha: 0, duration: 0.6, stagger: 0.02, ease: "power1.in" }, 0.7)
      .from(".bd-stick", { x: 420, y: -240, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" }, 0.9);
  });
  const reset = contextSafe(() => { setPicks([]); setRolled(false); busy.current = false; gsap.set(".bd-lay, .bd-mat", { clearProps: "all" }); });

  return (
    <section ref={root} className="build" id="build">
      <div className="build-copy">
        <h2>Build your own.</h2>
        <p aria-live="polite">{hint}</p>
        <div className="build-act">
          {rolled ? <button className="btn solid" onClick={reset}>Start another</button> : <button className="btn solid" disabled={!can} onClick={roll}>Roll it</button>}
          {!rolled && picks.length > 0 && <button className="btn" onClick={reset}>Clear the mat</button>}
        </div>
      </div>
      <div className="bd">
        <div className="bd-mat" aria-hidden />
        <div className="bd-lay" aria-hidden>
          {picks.includes("nori") && <i data-ing="nori" className="bd-nori" />}
          {INGS.filter((g) => picks.includes(g.id)).flatMap((g) => g.bits.map((b, i) => (
            <div key={g.id + i} data-ing={g.id} className="bit" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%` }}><Sprite n={b.s} eager style={{ rotate: `${b.r ?? 0}deg` }} /></div>
          )))}
        </div>
        {rolled && (
          <div className="bd-out" role="img" aria-label={hint}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="plate-img" src="/assets/dishes/empty.webp" alt="" />
            <div className="slices">{Array.from({ length: 6 }, (_, i) => <Slice key={i} picks={picks} />)}</div>
            {Array.from({ length: 16 }, (_, i) => <i key={i} className={`bd-seed grain ${i % 2 ? "dark" : ""}`} style={{ left: `${20 + ((i * 41) % 60)}%`, top: `${26 + ((i * 23) % 52)}%`, rotate: `${i * 50}deg` }} />)}
            <Sprite n="stick" eager className="bd-stick s1" /><Sprite n="stick" eager className="bd-stick s2" />
          </div>
        )}
      </div>
      <div className="chips" role="group" aria-label="Ingredients">
        {INGS.map((g) => (
          <button key={g.id} className="chip" aria-pressed={picks.includes(g.id)} disabled={rolled} onClick={(e) => add(g.id, e.currentTarget)}>
            <span><Sprite n={g.icon} /></span>{g.label}
          </button>
        ))}
      </div>
    </section>
  );
}
