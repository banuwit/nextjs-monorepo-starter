"use client";

import { useEffect, useRef } from "react";
import { drawAuthWaves } from "../utils/auth-waves";

// Frame statis yang dipakai saat pengguna meminta reduced motion.
const STILL_FRAME_SECONDS = 12;

export function AuthWaves() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const tick = (time: number) => {
      drawAuthWaves(context, width, height, time / 1000);
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      stop();
      if (reducedMotion.matches) {
        drawAuthWaves(context, width, height, STILL_FRAME_SECONDS);
      } else if (!document.hidden) {
        frame = requestAnimationFrame(tick);
      }
    };

    const observer = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      start();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", start);
    reducedMotion.addEventListener("change", start);

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", start);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(45rem_30rem_at_0%_0%,rgb(0_60_28/0.85),transparent_65%),radial-gradient(50rem_36rem_at_85%_35%,rgb(142_34_43/0.5),transparent_65%),radial-gradient(40rem_30rem_at_55%_75%,rgb(160_128_5/0.16),transparent_65%)]" />
      <canvas
        ref={canvasRef}
        className="absolute inset-x-0 top-0 h-[55%] w-full animate-in duration-1000 fade-in motion-reduce:animate-none lg:h-full"
      />
    </div>
  );
}
