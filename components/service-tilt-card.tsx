"use client";

import Link from "next/link";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import {
  computeTiltTarget,
  isTiltSettled,
  lerpTilt,
  REST_TILT,
  type TiltTarget,
} from "@/lib/tilt";

interface ServiceTiltCardProps {
  href: string;
  className: string;
  maxTiltDeg?: number;
  children: ReactNode;
}

const TILT_CSS_VARS = [
  "--tilt-rx",
  "--tilt-ry",
  "--tilt-gx",
  "--tilt-gy",
  "--tilt-sx",
  "--tilt-sy",
] as const;

export function ServiceTiltCard({
  href,
  className,
  maxTiltDeg = 9,
  children,
}: ServiceTiltCardProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const surfaceRef = useRef<HTMLElement>(null);
  const currentRef = useRef<TiltTarget>({ ...REST_TILT });
  const targetRef = useRef<TiltTarget>({ ...REST_TILT });
  const rafRef = useRef<number | null>(null);
  const activeRef = useRef(false);

  const clearInlineVars = (surface: HTMLElement) => {
    for (const cssVar of TILT_CSS_VARS) {
      surface.style.removeProperty(cssVar);
    }
  };

  const applyTilt = (surface: HTMLElement, state: TiltTarget) => {
    surface.style.setProperty("--tilt-rx", `${state.rotateX.toFixed(2)}deg`);
    surface.style.setProperty("--tilt-ry", `${state.rotateY.toFixed(2)}deg`);
    surface.style.setProperty("--tilt-gx", `${state.glareX.toFixed(1)}%`);
    surface.style.setProperty("--tilt-gy", `${state.glareY.toFixed(1)}%`);
    surface.style.setProperty("--tilt-sx", state.shiftX.toFixed(3));
    surface.style.setProperty("--tilt-sy", state.shiftY.toFixed(3));
  };

  const stopLoop = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const startLoop = () => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const surface = surfaceRef.current;
      if (!surface) {
        rafRef.current = null;
        return;
      }

      const alpha = activeRef.current ? 0.18 : 0.14;
      const next = lerpTilt(currentRef.current, targetRef.current, alpha);
      currentRef.current = next;

      if (isTiltSettled(next, targetRef.current)) {
        currentRef.current = { ...targetRef.current };
        if (activeRef.current) {
          applyTilt(surface, currentRef.current);
        } else {
          clearInlineVars(surface);
        }
        rafRef.current = null;
        return;
      }

      applyTilt(surface, next);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const canTilt = (pointerType: string): boolean => {
    if (pointerType !== "mouse") return false;
    return (
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  };

  const updatePointerTarget = (event: PointerEvent<HTMLAnchorElement>) => {
    if (!canTilt(event.pointerType)) return;
    const link = linkRef.current;
    const surface = surfaceRef.current;
    if (!link || !surface) return;

    const rect = link.getBoundingClientRect();
    targetRef.current = computeTiltTarget(event.clientX, event.clientY, rect, maxTiltDeg);

    if (!activeRef.current) {
      activeRef.current = true;
      surface.dataset.tilting = "true";
    }
    startLoop();
  };

  const handlePointerLeave = () => {
    const surface = surfaceRef.current;
    activeRef.current = false;
    targetRef.current = REST_TILT;
    if (surface) {
      surface.dataset.tilting = "false";
    }
    startLoop();
  };

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const handleMotionChange = () => {
      if (!reducedMotionQuery.matches) return;
      stopLoop();
      activeRef.current = false;
      currentRef.current = { ...REST_TILT };
      targetRef.current = REST_TILT;
      if (surfaceRef.current) {
        surfaceRef.current.dataset.tilting = "false";
        clearInlineVars(surfaceRef.current);
      }
    };

    reducedMotionQuery.addEventListener("change", handleMotionChange);
    return () => {
      stopLoop();
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <Link
      ref={linkRef}
      href={href}
      scroll={false}
      className={className}
      onPointerEnter={updatePointerTarget}
      onPointerMove={updatePointerTarget}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
    >
      <article ref={surfaceRef} className="service-card-surface" data-tilting="false">
        {children}
      </article>
    </Link>
  );
}
