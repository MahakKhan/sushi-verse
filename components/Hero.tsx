"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Draggable, gsap, reduced, useGSAP } from "@/lib/gsap";
import { DISHES, slotsFor, wrap } from "@/lib/dishes";
import { useDish } from "@/lib/store";
import { scrollToId } from "@/lib/scroll";
import Sprite from "./Sprite";

const N = DISHES.length;
const PX = 260; // drag distance for one dish
const NAV = [["Craft", "craft"], ["Menu", "menu"], ["Build", "build"], ["Restaurant", "restaurant"]];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const { index, select, ready } = useDish();
  const slots = useMemo(() => DISHES.map((_, i) => slotsFor(i)), []);
  // Plates and ingredients load for the current dish and its neighbours first.
  const [loaded, setLoaded] = useState<Set<number>>(() => new Set([0, 1, N - 1]));
  useEffect(() => {
    setLoaded((s) => new Set([...s, index, wrap(index + 1), wrap(index - 1)]));
  }, [index]);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setLoaded(new Set(DISHES.map((_, i) => i))), 1800);
    return () => clearTimeout(t);
  }, [ready]);

  const eng = useRef({
    rot: 0, shown: 0, tl: null as gsap.core.Timeline | null, throwing: false, live: true, mx: 0, my: 0,
    place: () => {}, dress: (_: number) => {}, turnTo: (_: number) => {},
  });

  useGSAP(() => {
    const el = root.current!, e = eng.current, rm = reduced();
    const q = gsap.utils.selector(el);
    const plates = q(".plate") as HTMLElement[], belt = q(".belt-slats")[0], ring = q(".belt-ring")[0];
    const titles = q(".hero-title") as HTMLElement[];
    let W = 0, H = 0, small = false;

    /** Project six plates onto an ellipse. Depth drives scale, stacking and light. */
    e.place = () => {
      const cx = W / 2, rx = W * (small ? 0.78 : 0.44), ry = H * (small ? 0.145 : 0.215), cy = H * (small ? 0.485 : 0.515);
      plates.forEach((p, i) => {
        const a = ((i - e.rot) / N) * Math.PI * 2, d = (Math.cos(a) + 1) / 2;
        const s = 0.3 + 0.7 * Math.pow(d, 1.7);
        p.style.transform = `translate3d(${cx + Math.sin(a) * rx}px,${cy + Math.cos(a) * ry}px,0) translate(-50%,-50%) scale(${s})`;
        p.style.zIndex = String(Math.round(d * 100));
        p.style.filter = d > 0.97 ? "none" : `brightness(${(0.5 + d * 0.5).toFixed(2)})`;
      });
      const oy = cy + ry * 0.16, o = [rx * 1.24, ry * 1.42], n = [rx * 0.8, ry * 0.6];
      const el2 = (r: number[]) => `M ${cx - r[0]} ${oy} a ${r[0]} ${r[1]} 0 1 0 ${r[0] * 2} 0 a ${r[0]} ${r[1]} 0 1 0 ${-r[0] * 2} 0 Z`;
      ring.setAttribute("d", el2(o) + el2(n));
      let d = "";
      for (let k = 0; k < 54; k++) {
        const a = ((k / 54) - e.rot / N) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
        d += `M${(cx + s * n[0]).toFixed(1)} ${(oy + c * n[1]).toFixed(1)}L${(cx + s * o[0]).toFixed(1)} ${(oy + c * o[1]).toFixed(1)}`;
      }
      belt.setAttribute("d", d);
    };
    const measure = () => {
      W = el.clientWidth; H = el.clientHeight; small = W < 768;
      titles.forEach((t) => {
        t.style.fontSize = "100px";
        t.style.fontSize = `${Math.min((W * (small ? 0.88 : 0.9)) / (t.scrollWidth / 100), H * (small ? 0.105 : 0.25))}px`;
      });
      e.place();
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure); ro.observe(el);

    const spr = (i: number) => q(`.spr[data-d="${i}"]`);
    const away = (i: number) => ({
      x: (k: number) => ((slots[i][k].x - 50) / 50) * W * 0.55, y: (k: number) => ((slots[i][k].y - 60) / 50) * H * 0.55,
      rotation: (k: number) => slots[i][k].r + (k % 2 ? 160 : -160),
    });
    const home = (i: number) => ({ x: 0, y: 0, scale: 1, autoAlpha: 1, rotation: (k: number) => slots[i][k].r });

    DISHES.forEach((_, i) => {
      gsap.set(spr(i), i === 0 ? home(0) : { autoAlpha: 0 });
      gsap.set(titles[i], { autoAlpha: i === 0 ? 1 : 0 });
      gsap.set(q(`.info[data-d="${i}"]`), { autoAlpha: i === 0 ? 1 : 0 });
      gsap.set(q(`.world[data-d="${i}"]`), { zIndex: i === 0 ? 1 : 0, autoAlpha: i === 0 ? 1 : 0 });
    });

    /** Signature transition: one 1.4s timeline. A new request completes the running one first, so they never overlap. */
    e.dress = (to) => {
      const from = e.shown;
      if (from === to) return;
      e.tl?.progress(1);
      e.shown = to;
      const tl = (e.tl = gsap.timeline());
      const wNew = q(`.world[data-d="${to}"]`), wOld = q(`.world[data-d="${from}"]`);
      if (rm) {
        tl.set([wOld, titles[from], q(`.info[data-d="${from}"]`), spr(from)], { autoAlpha: 0 }).set([wNew, titles[to], q(`.info[data-d="${to}"]`)], { autoAlpha: 1, zIndex: 1, clipPath: "none" }).set(titles[to], { clearProps: "zIndex" }).set(spr(to), home(to));
        return;
      }
      const L = (i: number) => titles[i].querySelectorAll(".ch");
      const a = away(from);
      tl.to(spr(from), { ...a, scale: 1.25, autoAlpha: 0, duration: 0.55, ease: "power2.in", stagger: { amount: 0.1 } }, 0)
        .to(L(from), { yPercent: -112, duration: 0.42, ease: "power3.in", stagger: 0.012 }, 0)
        .to(q(`.info[data-d="${from}"]`), { autoAlpha: 0, y: -14, duration: 0.3 }, 0)
        .fromTo(q(".ribbon"), { x: -W * 1.75, autoAlpha: 1 }, { x: W * 1.3, duration: 1.25, ease: "sine.inOut" }, 0.02)
        .set(q(".ribbon"), { autoAlpha: 0 })
        .set(wOld, { zIndex: 1 }, 0.3).set(wNew, { zIndex: 2, autoAlpha: 1 }, 0.3)
        .fromTo(wNew, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(120% at 50% 50%)", duration: 0.75, ease: "power2.inOut" }, 0.3)
        .set(wOld, { zIndex: 0, autoAlpha: 0 }, 1.06).set(wNew, { zIndex: 1, clipPath: "none" }, 1.06)
        .set(titles[from], { autoAlpha: 0 }, 0.6).set(titles[to], { autoAlpha: 1 }, 0.55)
        .fromTo(L(to), { yPercent: 112 }, { yPercent: 0, duration: 0.7, ease: "expo.out", stagger: 0.016 }, 0.55)
        .fromTo(q(`.info[data-d="${to}"]`), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.85)
        .fromTo(spr(to), { x: (k: number) => ((50 - slots[to][k].x) / 100) * W * 0.8, y: (k: number) => ((68 - slots[to][k].y) / 100) * H * 0.8, scale: 0.15, autoAlpha: 0, rotation: (k: number) => slots[to][k].r - 140 },
          { ...home(to), duration: 0.8, ease: "back.out(1.3)", stagger: { amount: 0.14 } }, 0.6);
    };

    const proxy = document.createElement("div");
    e.turnTo = (i) => {
      const target = e.rot + ((((i - e.rot) % N) + N * 1.5) % N) - N / 2;
      gsap.killTweensOf(proxy);
      gsap.to(e, { rot: target, duration: rm ? 0 : 1.25, ease: "power3.inOut", overwrite: true, onUpdate: e.place, onComplete: e.place });
    };

    const [drag] = Draggable.create(proxy, {
      type: "x", trigger: q(".stage")[0], inertia: true, dragClickables: true, minimumMovement: 6, cursor: "grab", activeCursor: "grabbing",
      snap: { x: (v: number) => Math.round(v / PX) * PX }, maxDuration: 1.1, minDuration: 0.35,
      onPress() { gsap.killTweensOf(e, "rot"); gsap.set(proxy, { x: -e.rot * PX }); this.update(); },
      onDrag() { e.rot = -this.x / PX; e.place(); },
      onThrowUpdate() { e.rot = -this.x / PX; e.place(); },
      onDragEnd() { const to = Math.round(-this.endX / PX); e.throwing = wrap(to) !== e.shown; select(to); },
      onThrowComplete() { e.rot = Math.round(e.rot); e.throwing = false; e.place(); },
      onClick(ev: PointerEvent) {
        const p = (ev.target as HTMLElement).closest<HTMLElement>(".plate");
        if (p) select(Number(p.dataset.i)); else e.turnTo(e.shown);
      },
    });

    // One loop floats every visible ingredient; it sleeps when the hero is off screen.
    const layers = [0.35, 0.8, 1.7];
    const imgs = DISHES.map((_, i) => spr(i).map((s) => (s as HTMLElement).firstElementChild as HTMLElement));
    let px = 0, py = 0;
    const tick = (t: number) => {
      if (!e.live || rm) return;
      px += (e.mx - px) * 0.06; py += (e.my - py) * 0.06;
      imgs[e.shown].forEach((im, k) => {
        const s = slots[e.shown][k], z = layers[s.layer];
        im.style.transform = `translate3d(${(-px * 26 * z + Math.cos(t * s.speed * 0.7 + k) * 7 * z).toFixed(1)}px,${(-py * 20 * z + Math.sin(t * s.speed + k * 2) * 13 * z).toFixed(1)}px,0) rotate(${(Math.sin(t * s.speed * 0.6 + k) * 9).toFixed(1)}deg)`;
      });
    };
    gsap.ticker.add(tick);
    const move = (ev: PointerEvent) => { if (ev.pointerType === "mouse") { e.mx = (ev.clientX / W - 0.5) * 2; e.my = (ev.clientY / H - 0.5) * 2; } };
    el.addEventListener("pointermove", move);
    const io = new IntersectionObserver(([x]) => { e.live = x.isIntersecting; }); io.observe(el);

    return () => { ro.disconnect(); io.disconnect(); gsap.ticker.remove(tick); el.removeEventListener("pointermove", move); drag.kill(); };
  }, { scope: root });

  useEffect(() => {
    const e = eng.current;
    if (e.throwing) e.throwing = false; else e.turnTo(index);
    e.dress(index);
  }, [index]);

  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      if (!eng.current.live || window.scrollY > window.innerHeight * 0.6) return;
      if (ev.key === "ArrowRight") select(index + 1);
      if (ev.key === "ArrowLeft") select(index - 1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, select]);

  // Entrance, once the soy sauce wipe clears.
  useGSAP(() => {
    if (!ready || reduced()) return;
    const e = eng.current;
    gsap.fromTo(e, { rot: -2.2 }, { rot: 0, duration: 1.9, ease: "expo.out", onUpdate: () => e.place(), overwrite: true });
    gsap.from(".hero-title[data-d='0'] .ch", { yPercent: 112, duration: 0.95, stagger: 0.025, ease: "expo.out", delay: 0.2 });
    gsap.from(".spr[data-d='0']", { scale: 0, duration: 1, stagger: 0.04, ease: "back.out(1.4)", delay: 0.3 });
    gsap.from(".hero-top > *, .hero-bottom > *", { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.07, delay: 0.7 });
  }, { dependencies: [ready], scope: root });

  const cur = DISHES[index];
  return (
    <section id="top" ref={root} className="hero" aria-roledescription="carousel" aria-label="Six dishes on a turning conveyor">
      {DISHES.map((d, i) => (
        <div key={d.id} className="world" data-d={i} style={{ "--c1": d.c[0], "--c2": d.c[1], "--c3": d.c[2] } as React.CSSProperties}><i className="sun" /></div>
      ))}
      <div className="stage">
        <svg className="belt" aria-hidden><path className="belt-ring" fillRule="evenodd" /><path className="belt-slats" /></svg>
        {DISHES.map((d, i) => (
          <div key={d.id} className="plate" data-i={i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/assets/dishes/${d.id}${loaded.has(i) ? "" : "-sm"}.webp`} width={1260} height={978} alt={i === index ? `${d.name.join(" ")} on a round black plate` : ""} draggable={false} />
          </div>
        ))}
        {DISHES.map((d, i) => (
          <p key={d.id} className="hero-title" data-d={i} style={{ color: d.c[2] }} aria-hidden>
            {d.name.map((w) => <span key={w} className="wd">{[...w].map((c, k) => <span key={k} className="clip"><span className="ch">{c}</span></span>)}</span>)}
          </p>
        ))}
        {DISHES.map((d, i) => slots[i].map((s, k) => (
          <div key={`${d.id}${k}`} className={`spr l${s.layer} n${k}`} data-d={i} style={{ left: `${s.x}%`, top: `${s.y}%`, "--w": `${s.w}` } as React.CSSProperties}><div>{(loaded.has(i) || i === index) && <Sprite n={`${d.id}-${d.sprites[k]}`} eager />}</div></div>
        )))}
        <Sprite n="ribbon" className="ribbon" eager />
      </div>

      <header className="hero-top">
        <h1 className="wordmark">Sushi Verse</h1>
        <p className="tagline">Every bite. A different world.</p>
        <nav aria-label="Sections">{NAV.map(([l, id]) => <a key={id} href={`#${id}`} onClick={(ev) => { ev.preventDefault(); scrollToId(id); }}>{l}</a>)}</nav>
      </header>

      <div className="hero-bottom">
        <div className="info-wrap">
          {DISHES.map((d, i) => <p key={d.id} className="info info-line" data-d={i} aria-hidden={i !== index}>{d.line}</p>)}
        </div>
        <div className="info-wrap info-right">
          {DISHES.map((d, i) => <ul key={d.id} className="info info-ing" data-d={i} aria-hidden={i !== index}>{d.ingredients.map((g) => <li key={g}>{g}</li>)}</ul>)}
        </div>
      </div>
      <div className="hero-ctrl">
        <button aria-label="Previous dish" onClick={() => select(index - 1)}>←</button>
        <div role="group" aria-label="Choose a dish">
          {DISHES.map((d, i) => <button key={d.id} className="num" aria-label={d.name.join(" ")} aria-current={i === index} onClick={() => select(i)}>{d.numeral}</button>)}
        </div>
        <button aria-label="Next dish" onClick={() => select(index + 1)}>→</button>
        <span className="count" aria-hidden>{index + 1} / {N}</span>
      </div>
      <p className="sr-only" aria-live="polite">{cur.name.join(" ")}. {cur.line}</p>
    </section>
  );
}
