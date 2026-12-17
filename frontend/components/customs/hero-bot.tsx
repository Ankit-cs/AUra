"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function HeroBot({ className }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [yawning, setYawning] = useState(false);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (mq.matches) svg.pauseAnimations();
      else svg.unpauseAnimations();
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let idle: ReturnType<typeof setTimeout> | null = null;
    let yawn: ReturnType<typeof setTimeout> | null = null;
    const arm = () => {
      if (idle) clearTimeout(idle);
      if (yawn) clearTimeout(yawn);
      setYawning(false);
      idle = setTimeout(() => {
        setYawning(true);
        yawn = setTimeout(() => setYawning(false), 2400);
      }, 30_000);
    };
    arm();
    const evs: (keyof WindowEventMap)[] = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"];
    evs.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    return () => {
      if (idle) clearTimeout(idle);
      if (yawn) clearTimeout(yawn);
      evs.forEach((e) => window.removeEventListener(e, arm));
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 480 400"
      aria-hidden="true"
      className={cn("hero-bot select-none", yawning && "yawning", className)}
      role="img"
    >
      <defs>
        <linearGradient id="hb-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ink)" stopOpacity="0.13" />
          <stop offset="0.62" stopColor="var(--ink)" stopOpacity="0.05" />
          <stop offset="1" stopColor="var(--ink)" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="hb-body-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--ink)" stopOpacity="0.2" />
          <stop offset="0.62" stopColor="var(--ink)" stopOpacity="0.11" />
          <stop offset="1" stopColor="var(--ink)" stopOpacity="0.05" />
        </linearGradient>
        <linearGradient id="hb-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id="hb-aurora-grad"
          gradientUnits="userSpaceOnUse"
          x1="-60"
          y1="100"
          x2="420"
          y2="300"
        >
          <stop offset="0" stopColor="#a2c0a9" stopOpacity="0" />
          <stop offset="0.31" stopColor="#a2c0a9" stopOpacity="0.85" />
          <stop offset="0.52" stopColor="#9ec8e6" stopOpacity="0.8" />
          <stop offset="0.72" stopColor="#c9b6e4" stopOpacity="0.8" />
          <stop offset="0.94" stopColor="#e7cf9e" stopOpacity="0.7" />
          <stop offset="1" stopColor="#e7cf9e" stopOpacity="0" />
          <animateTransform
            attributeName="gradientTransform"
            type="translate"
            values="-48 0; 48 0; -48 0"
            keyTimes="0; 0.5; 1"
            dur="9s"
            calcMode="spline"
            keySplines="0.45 0 0.55 1; 0.45 0 0.55 1"
            repeatCount="indefinite"
          />
        </linearGradient>
        <clipPath id="hb-clip">
          <path d="M240 106 C304 106 344 150 344 214 C344 278 300 320 240 320 C180 320 136 278 136 214 C136 150 176 106 240 106 Z" />
        </clipPath>
        <clipPath id="hb-eye-win">
          <rect x="210" y="182" width="13" height="24" rx="6.5" />
          <rect x="257" y="182" width="13" height="24" rx="6.5" />
        </clipPath>
        <filter id="hb-blur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="hb-blush-blur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="hb-sheen-blur" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      <ellipse className="hb-shadow" cx="240" cy="348" rx="76" ry="11" fill="var(--ink)" filter="url(#hb-blur)" />

      <g className="hb-bot">
        <path
          className="hb-body-path"
          d="M240 106 C304 106 344 150 344 214 C344 278 300 320 240 320 C180 320 136 278 136 214 C136 150 176 106 240 106 Z"
          fill="url(#hb-body)"
          stroke="var(--ink)"
          strokeOpacity="0.3"
          strokeWidth="1"
        />

        <rect
          className="hb-aurora"
          x="136"
          y="106"
          width="208"
          height="214"
          clipPath="url(#hb-clip)"
          fill="url(#hb-aurora-grad)"
        />

        <path
          d="M168 262 C188 302 212 318 240 318 C268 318 292 302 312 262 C296 296 270 310 240 310 C210 310 184 296 168 262 Z"
          fill="var(--ink)"
          fillOpacity="0.1"
          filter="url(#hb-blur)"
        />
        <ellipse cx="240" cy="132" rx="40" ry="7" fill="url(#hb-gloss)" filter="url(#hb-sheen-blur)" />

        <g className="hb-eyes">
          <g clipPath="url(#hb-eye-win)">
            <g className="hb-eye-unit">
              <rect className="hb-eye" x="210" y="182" width="13" height="24" rx="6.5" fill="var(--ink)" />
              <circle className="hb-glint" cx="213.5" cy="187.5" r="2.6" fill="var(--paper)" opacity="0.9" />
            </g>
            <g className="hb-eye-unit">
              <rect className="hb-eye" x="257" y="182" width="13" height="24" rx="6.5" fill="var(--ink)" />
              <circle className="hb-glint" cx="260.5" cy="187.5" r="2.6" fill="var(--paper)" opacity="0.9" />
            </g>
          </g>
        </g>
        <ellipse className="hb-blush" cx="204" cy="216" rx="10" ry="5.5" fill="#d9a8a8" opacity="0.4" filter="url(#hb-blush-blur)" />
        <ellipse className="hb-blush" cx="276" cy="216" rx="10" ry="5.5" fill="#d9a8a8" opacity="0.4" filter="url(#hb-blush-blur)" />
        <path className="hb-smile" d="M228 222 Q240 231 252 222" fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeOpacity="0.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
