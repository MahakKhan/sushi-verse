"use client";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { wrap } from "./dishes";
import { scrollToId } from "./scroll";

/** The one source of truth for which dish is on stage. */
type Store = { index: number; select: (i: number) => void; bringToStage: (i: number) => void; ready: boolean; setReady: (v: boolean) => void };
const Ctx = createContext<Store | null>(null);

export function DishProvider({ children }: { children: React.ReactNode }) {
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const select = useCallback((i: number) => setIndex(wrap(i)), []);
  const bringToStage = useCallback((i: number) => {
    scrollToId("top");
    window.setTimeout(() => setIndex(wrap(i)), 900);
  }, []);
  const v = useMemo(() => ({ index, select, bringToStage, ready, setReady }), [index, select, bringToStage, ready]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export const useDish = () => { const c = useContext(Ctx); if (!c) throw new Error("DishProvider missing"); return c; };
