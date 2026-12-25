import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => { lenis = l; };
export const lockScroll = (on: boolean) => {
  document.documentElement.style.overflow = on ? "hidden" : "";
  if (on) lenis?.stop(); else lenis?.start();
};
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.4 }); else el.scrollIntoView();
}
