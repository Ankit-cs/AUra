"use client";

import type { CSSProperties } from "react";
import { LogoMark } from "./bits";
import { ThemeToggle } from "./theme";
import type { View } from "./shell";

const GITHUB_URL = "https://github.com/Ankit-cs/multilingual";
const GITHUB_SLUG = "Ankit-cs/multilingual";

const BAND_EDGE =
  "M 0 14 C 60 8 120 16 190 12 C 260 8 320 18 400 13 C 470 9 540 17 620 12 C 700 7 770 18 850 13 C 920 9 990 16 1070 11 C 1150 7 1220 18 1300 13 C 1370 9 1450 17 1520 12 C 1560 9 1580 13 1600 11";

function YarnPom({
  id,
  light,
  base,
  dark,
  className,
  tilt,
}: {
  id: string;
  light: string;
  base: string;
  dark: string;
  className?: string;
  tilt: number;
}) {
  return (
    <svg
      viewBox="0 0 26 26"
      aria-hidden="true"
      className={`absolute h-[22px] w-[22px] ${className ?? ""}`}
    >
      <defs>
        <radialGradient id={id} cx="0.36" cy="0.3" r="0.9">
          <stop offset="0" stopColor={light} />
          <stop offset="0.5" stopColor={base} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
        <filter id={`${id}-fluff`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.14" numOctaves="3" seed="4" result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g className="hb-pom" style={{ "--tilt": `${tilt}deg` } as CSSProperties} filter={`url(#${id}-fluff)`}>
        <circle cx="13" cy="13" r="10.5" fill={`url(#${id})`} />
        <g fill="none" strokeLinecap="round">
          <path d="M 4.5 9.5 Q 13 5 21.5 9.5" stroke={dark} strokeWidth="1.5" />
          <path d="M 3.8 13 Q 13 9.6 22.2 13" stroke={light} strokeWidth="1.5" />
          <path d="M 4.5 16.5 Q 13 13.6 21.5 16.5" stroke={dark} strokeWidth="1.5" />
          <path d="M 6.5 20 Q 13 17.8 19.5 20" stroke={light} strokeWidth="1.5" />
        </g>
      </g>
    </svg>
  );
}

function FeltBand() {
  return (
    <div className="relative" aria-hidden="true">
      <svg viewBox="0 0 1600 30" preserveAspectRatio="none" className="block h-[26px] w-full sm:h-[30px]">
        <defs>
          <clipPath id="ft-band">
            <path d={`${BAND_EDGE} L 1600 30 L 0 30 Z`} />
          </clipPath>
          <filter id="ft-grain" x="-2%" y="-2%" width="104%" height="104%">
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="4" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <filter id="ft-soft" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
        </defs>
        <g clipPath="url(#ft-band)">
          <path d={`${BAND_EDGE} L 1600 30 L 0 30 Z`} fill="var(--paper)" />
          <ellipse cx="240" cy="26" rx="230" ry="20" fill="#682269" opacity="0.48" filter="url(#ft-soft)" />
          <ellipse cx="640" cy="28" rx="220" ry="18" fill="#ec6423" opacity="0.42" filter="url(#ft-soft)" />
          <ellipse cx="1010" cy="27" rx="210" ry="18" fill="#8b3a8d" opacity="0.44" filter="url(#ft-soft)" />
          <ellipse cx="1400" cy="28" rx="230" ry="19" fill="#f48249" opacity="0.42" filter="url(#ft-soft)" />
          <rect x="0" y="0" width="1600" height="30" filter="url(#ft-grain)" opacity="0.08" style={{ mixBlendMode: "multiply" }} />
          <path
            d={BAND_EDGE}
            fill="none"
            stroke="var(--ink)"
            strokeOpacity="0.35"
            strokeWidth="2"
            strokeDasharray="0.5 10"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      </svg>
      <YarnPom id="ft-pom-plum" light="#a84fa9" base="#682269" dark="#451346" tilt={-8} className="left-6 top-[-9px] sm:left-12" />
      <YarnPom id="ft-pom-orange" light="#f89763" base="#ec6423" dark="#b3410b" tilt={7} className="right-8 top-[-7px] sm:right-16" />
    </div>
  );
}

function GitHubIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

const SURFACES: { label: string; view: View }[] = [
  { label: "Overview", view: "home" },
  { label: "Why it exists", view: "why" },
  { label: "Agents", view: "agents" },
  { label: "Benchmark", view: "trust" },
  { label: "Call Counter", view: "agent" },
  { label: "Control Room", view: "merchant" },
];

const TRUST_LINKS: { label: string; view: View }[] = [
  { label: "Six controls", view: "trust" },
  { label: "Requirement checklist", view: "trust" },
  { label: "5-Call & Twilio Proof", view: "trust" },
  { label: "AUra-Bench", view: "trust" },
  { label: "PolicyGate tiers", view: "why" },
];

const GUARANTEES = [
  {
    eyebrow: "Every action",
    badge: "Policy Gate checked",
    icon: (
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8 1.5L2.5 4v4c0 3.4 2.3 5.9 5.5 6.5 3.2-.6 5.5-3.1 5.5-6.5V4L8 1.5z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M5.7 8.2l1.6 1.6 3.2-3.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    eyebrow: "Every call record",
    badge: "AES-256-GCM at rest",
    icon: (
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
        <path d="M5.2 7V5a2.8 2.8 0 015.6 0v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    eyebrow: "Every event",
    badge: "SHA-256 hash chain",
    icon: (
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M6.5 9.5l3-3M5 11.5l-1.2 1.2a2.1 2.1 0 01-3-3L2 8.5M11 4.5l1.2-1.2a2.1 2.1 0 013 3L14 7.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
];

export function SiteFooter({ onEnter }: { onEnter: (view: View) => void }) {
  return (
    <footer className="mt-8 bg-paper">
      <FeltBand />
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-10 pt-10 sm:px-8">
        {/* Top Columns */}
        <div className="grid gap-10 lg:grid-cols-[1.35fr_repeat(3,minmax(0,1fr))] lg:gap-12">
          <div className="flex flex-col justify-between gap-6">
            <div>
              <button
                type="button"
                onClick={() => onEnter("home")}
                className="group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                aria-label="AUra home"
              >
                <LogoMark size={34} className="text-ink transition-transform duration-200 group-hover:scale-105" />
                <div className="flex flex-col text-left">
                  <span className="font-display text-[16px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                    AUra
                  </span>
                  <span className="text-[10.5px] leading-tight tracking-[0.03em] text-inksoft">
                    Talk · Transact · Trust
                  </span>
                </div>
              </button>
              <p className="mt-4 max-w-[34ch] text-[13px] leading-relaxed text-inksoft">
                Multilingual inbound voice agent for banking. Built by Team AV for AUreka 2026, Track 3.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <ThemeToggle />
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-paper2 px-3.5 py-1.5 font-mono text-[11px] text-inksoft transition-colors hover:border-ink/40 hover:text-ink"
              >
                <GitHubIcon />
                <span>{GITHUB_SLUG}</span>
              </a>
              <span className="rounded-full border border-[#ec6423]/50 bg-au-orange-ink px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-au-orange">
                SIMULATED CBS
              </span>
            </div>
          </div>

          <nav className="flex flex-col" aria-label="Surfaces">
            <span className="label-caps mb-3 text-ink">Surfaces</span>
            <div className="flex flex-col gap-2">
              {SURFACES.map((l) => (
                <button
                  key={l.label}
                  type="button"
                  onClick={() => onEnter(l.view)}
                  className="w-fit text-left text-[13px] text-inksoft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {l.label}
                </button>
              ))}
            </div>
          </nav>

          <nav className="flex flex-col" aria-label="Trust">
            <span className="label-caps mb-3 text-ink">Trust</span>
            <div className="flex flex-col gap-2">
              {TRUST_LINKS.map((l) => (
                <button
                  key={l.label}
                  type="button"
                  onClick={() => onEnter(l.view)}
                  className="w-fit text-left text-[13px] text-inksoft transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {l.label}
                </button>
              ))}
            </div>
          </nav>

          <div className="flex flex-col">
            <span className="label-caps mb-3 text-ink">Docs &amp; Code</span>
            <div className="flex flex-col gap-2 text-[13px] text-inksoft">
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit transition-colors hover:text-ink"
              >
                GitHub Repository
              </a>
              <a
                href={`${GITHUB_URL}/blob/main/docs/architecture.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit transition-colors hover:text-ink"
              >
                Architecture
              </a>
              <a
                href={`${GITHUB_URL}/blob/main/docs/privacy.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit transition-colors hover:text-ink"
              >
                Privacy Notes
              </a>
              <a
                href={`${GITHUB_URL}/blob/main/docs/requirements.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit transition-colors hover:text-ink"
              >
                Requirements Map
              </a>
              <a
                href={`${GITHUB_URL}/blob/main/docs/sample-audit-trail.md`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit transition-colors hover:text-ink"
              >
                Sample Audit Trail
              </a>
            </div>
          </div>
        </div>

        {/* Security Guarantee Strip */}
        <div className="mt-10 grid gap-4 border-t border-line pt-8 sm:grid-cols-3">
          {GUARANTEES.map((g) => (
            <div key={g.badge} className="flex flex-col items-start gap-2">
              <span className="font-mono text-[11px] text-inksoft">{g.eyebrow}</span>
              <span className="inline-flex items-center gap-2 rounded-[4px] border border-[#682269]/30 bg-card px-3 py-1.5 font-mono text-[11.5px] text-ink">
                <span className="text-au-orange">{g.icon}</span>
                {g.badge}
              </span>
            </div>
          ))}
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[11.5px] text-inksoft">
          <span className="inline-flex items-center gap-2 font-mono text-ink">
            <span className="h-2 w-2 rounded-full bg-[#ec6423]" aria-hidden="true" />
            © 2026 Team AV · AUra
          </span>
          <span>
            Independent AUreka 2026 (Track 3) prototype by Team AV — simulated core banking, no live AU Bank accounts or customer data.
          </span>
        </div>
      </div>
    </footer>
  );
}
