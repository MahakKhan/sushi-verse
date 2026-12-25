"use client";
import { useRef, useState } from "react";
import { gsap, reduced, useGSAP } from "@/lib/gsap";

export default function Restaurant() {
  const root = useRef<HTMLElement>(null);
  const [asked, setAsked] = useState(false);
  useGSAP(() => {
    if (reduced()) return;
    gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "+=150%", pin: true, scrub: 0.5 } })
      .fromTo(".rs-door", { xPercent: 0 }, { xPercent: (i) => (i ? 101 : -101), duration: 1, ease: "power1.inOut" }, 0)
      .fromTo(".rs-photo", { scale: 1.45 }, { scale: 1.02, duration: 1.6 }, 0)
      .from(".rs-copy > *", { y: 60, autoAlpha: 0, duration: 0.4, stagger: 0.1, ease: "power2.out" }, 0.85);
  }, { scope: root });
  return (
    <section ref={root} className="restaurant" id="restaurant">
      <div className="rs-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/backgrounds/interior.webp" alt="Dark timber sushi counters under paper lanterns" width={1920} height={1079} loading="lazy" />
        <i className="rs-glow" aria-hidden />
      </div>
      <div className="rs-copy">
        <h2>Take a seat at the counter.</h2>
        <button className="btn solid" onClick={() => setAsked(true)}>Reserve a seat</button>
        <p role="status">{asked ? "Sushi Verse is a design concept, so there is no table to book. Stay and look around." : "Low light, dark timber, nothing between you and the chef."}</p>
      </div>
      <div className="rs-door" aria-hidden><i /></div><div className="rs-door r" aria-hidden><i /></div>
    </section>
  );
}
