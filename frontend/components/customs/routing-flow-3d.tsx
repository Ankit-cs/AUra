"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";
import { ManifestRow, SectionLabel, Stamp } from "./bits";

interface StageInfo {
  id: string;
  label: string;
  latency: string;
  detail: string;
  role: string;
  color: string;
  lightColor: string;
}

const STAGES: StageInfo[] = [
  {
    id: "ingress",
    label: "01 · Ingress & VAD",
    latency: "40 ms",
    detail: "16 kHz PCM WebSocket / Exotel SIP ingress with WebRTC AEC3 noise suppression and Silero VAD.",
    role: "TELEPHONY",
    color: "#a2c0a9",
    lightColor: "#0f7a4d",
  },
  {
    id: "asr",
    label: "02 · Multilingual ASR",
    latency: "150 ms",
    detail: "Sarvam Saaras STT + 12 AU Bank languages, Hinglish code-switching & phonetic digit normalizer.",
    role: "SPEECH",
    color: "#9ec8e6",
    lightColor: "#2563eb",
  },
  {
    id: "gate",
    label: "03 · PolicyGate",
    latency: "60 ms",
    detail: "Deterministic Tier 0 → Tier 1 (OTP) → Tier 2 (OTP + Last-4) authorization, consent & PII masking.",
    role: "CONTROL",
    color: "#d6a251",
    lightColor: "#916a1e",
  },
  {
    id: "cbs",
    label: "04 · CBS / KB / Desk",
    latency: "180 ms",
    detail: "Grounded KB answers, Simulated CBS read/write actions, or P0/P1/P2 warm handoff to Human Desk.",
    role: "EXECUTION",
    color: "#a2c0a9",
    lightColor: "#0f7a4d",
  },
  {
    id: "tts",
    label: "05 · Streaming TTS & Ledger",
    latency: "160 ms",
    detail: "Clause-by-clause Sarvam Bulbul / Gemini TTS with barge-in flush and SHA-256 hash-chained audit.",
    role: "EGRESS",
    color: "#c9b6e4",
    lightColor: "#6d28d9",
  },
];

export function RoutingFlow3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(2);
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const sync = () => setIsLight(document.documentElement.classList.contains("light"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = 220;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 7.6);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const nodes: THREE.Mesh[] = [];
    const spacing = 2.1;
    const startX = -((STAGES.length - 1) * spacing) / 2;

    const linePoints: THREE.Vector3[] = [];
    STAGES.forEach((s, idx) => {
      const x = startX + idx * spacing;
      linePoints.push(new THREE.Vector3(x, 0, 0));

      const geo = new THREE.OctahedronGeometry(idx === activeIdx ? 0.44 : 0.34, 0);
      const mat = new THREE.MeshBasicMaterial({
        color: isLight ? s.lightColor : s.color,
        wireframe: idx !== activeIdx,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, 0, 0);
      scene.add(mesh);
      nodes.push(mesh);
    });

    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
    const lineMat = new THREE.LineBasicMaterial({ color: isLight ? 0x999999 : 0x666666, transparent: true, opacity: 0.6 });
    scene.add(new THREE.Line(lineGeo, lineMat));

    const pulseGeo = new THREE.SphereGeometry(0.1, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({ color: isLight ? 0x0f7a4d : 0xa2c0a9 });
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    scene.add(pulse);

    let rafId = 0;
    const start = performance.now();
    const animate = () => {
      const t = (performance.now() - start) / 1000;
      nodes.forEach((m, i) => {
        m.rotation.y = t * (i === activeIdx ? 1.2 : 0.5);
        m.rotation.x = Math.sin(t + i) * 0.25;
      });
      const progress = (t * 0.45) % 1;
      pulse.position.x = startX + progress * (STAGES.length - 1) * spacing;
      pulse.position.y = Math.sin(progress * Math.PI * 4) * 0.08;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, [activeIdx, isLight]);

  const active = STAGES[activeIdx];

  return (
    <div className="doc overflow-hidden p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <SectionLabel>3d voice pipeline &amp; latency budget</SectionLabel>
          <h2 className="mt-2 font-display text-[20px] font-semibold tracking-[-0.02em] text-ink">
            Sub-800ms Call Routing Architecture
          </h2>
        </div>
        <Stamp kind="cleared" animate={false}>TOTAL P50 · 590ms</Stamp>
      </div>

      <div ref={mountRef} className="mt-4 h-[220px] w-full rounded-[4px] border border-line bg-paper2/60" />

      <div className="mt-4 flex flex-wrap gap-1.5">
        {STAGES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveIdx(idx)}
            className={cn(
              "rounded-[3px] border px-2.5 py-1.5 font-mono text-[11px] transition-colors",
              idx === activeIdx
                ? "border-ink/40 bg-ink text-paper"
                : "border-line2 bg-paper2 text-inksoft hover:text-ink"
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-[4px] border border-line bg-paper2/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-[16px] font-semibold text-ink">{active.label}</span>
          <Stamp kind="ink" animate={false}>{active.role}</Stamp>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-inksoft">{active.detail}</p>
        <div className="mt-3 border-t border-line pt-2">
          <ManifestRow left="Stage p50 budget" right={active.latency} mono />
        </div>
      </div>
    </div>
  );
}
