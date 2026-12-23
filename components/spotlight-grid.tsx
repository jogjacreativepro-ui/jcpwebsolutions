"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { computeSpotlightPoint } from "@/lib/spotlight";

interface SpotlightGridProps {
  className: string;
  cardSelector?: string;
  children: ReactNode;
}

export function SpotlightGrid({
  className,
  cardSelector = ".advantage-card",
  children,
}: SpotlightGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopFrame = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const resetGrid = () => {
    stopFrame();
    pointerRef.current = null;
    const grid = gridRef.current;
    if (!grid) return;
    grid.dataset.spotActive = "false";
    const cards = grid.querySelectorAll<HTMLElement>(cardSelector);
    cards.forEach((card) => {
      card.dataset.spotHover = "false";
      card.style.removeProperty("--spot-x");
      card.style.removeProperty("--spot-y");
    });
  };

  const canSpotlight = (pointerType: string): boolean => {
    if (pointerType !== "mouse") return false;
    return (
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  };

  const flushCoordinates = () => {
    rafRef.current = null;
    const grid = gridRef.current;
    const pointer = pointerRef.current;
    if (!grid || !pointer) return;

    const cards = Array.from(grid.querySelectorAll<HTMLElement>(cardSelector));
    // Batch all geometry reads before mutating styles to prevent forced reflow.
    const rects = cards.map((card) => card.getBoundingClientRect());

    grid.dataset.spotActive = "true";
    for (let i = 0; i < cards.length; i += 1) {
      const point = computeSpotlightPoint(pointer.x, pointer.y, rects[i]);
      const card = cards[i];
      card.style.setProperty("--spot-x", `${point.x}px`);
      card.style.setProperty("--spot-y", `${point.y}px`);
      card.dataset.spotHover = point.inside ? "true" : "false";
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!canSpotlight(event.pointerType)) return;
    pointerRef.current = { x: event.clientX, y: event.clientY };
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(flushCoordinates);
    }
  };

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = () => {
      if (reducedMotionQuery.matches) {
        resetGrid();
      }
    };

    reducedMotionQuery.addEventListener("change", handleMotionChange);
    return () => {
      stopFrame();
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <div
      ref={gridRef}
      className={className}
      data-spot-active="false"
      onPointerEnter={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetGrid}
      onPointerCancel={resetGrid}
    >
      {children}
    </div>
  );
}
