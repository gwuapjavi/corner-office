"use client";

import { RefObject, useEffect, useState } from "react";
import type { Insets } from "./TowerScene";

// Measures how much of the screen the UI panel covers, so the tower scene
// can center the player's office in the space that's left.
// Panel on the right (desktop) -> right inset. Panel at the bottom (phone) -> bottom inset.
export function useInsets(
  containerRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  top: number,
): Insets {
  const [insets, setInsets] = useState<Insets>({ top, right: 0, bottom: 0, left: 0 });
  useEffect(() => {
    const c = containerRef.current;
    const p = panelRef.current;
    if (!c || !p) return;
    const ro = new ResizeObserver(() => {
      const cr = c.getBoundingClientRect();
      const pr = p.getBoundingClientRect();
      const onSide = pr.width < cr.width * 0.55 && pr.left > cr.left + cr.width * 0.4;
      setInsets(
        onSide
          ? { top, right: cr.right - pr.left, bottom: 0, left: 0 }
          : { top, right: 0, bottom: cr.bottom - pr.top, left: 0 },
      );
    });
    ro.observe(c);
    ro.observe(p);
    return () => ro.disconnect();
  }, [containerRef, panelRef, top]);
  return insets;
}
