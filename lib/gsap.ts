import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, Draggable, InertiaPlugin, MotionPathPlugin, Flip);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, Draggable, Flip, useGSAP };

export const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isSmall = () => typeof window !== "undefined" && window.innerWidth < 768;
