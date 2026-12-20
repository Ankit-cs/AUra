"use client";

import { GhostButton, InkButton, Reveal, SectionLabel } from "./bits";
import type { View } from "./shell";

export function WhyPage({ onEnter }: { onEnter: (view: View) => void }) {
  return (
    <div className="space-y-12">
      <section className="max-w-[70ch] pt-4">
        <p className="label-caps">why it exists</p>
        <h1 className="mt-4 font-display text-[clamp(32px,4.5vw,52px)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink">
          Voice AI in banking fails when it guesses.
        </h1>
        <p className="mt-5 text-[16px] leading-relaxed text-inksoft">
          Callers in India switch between Hindi, English, Gujarati, and Marathi mid-sentence.
          Traditional IVRs trap them in rigid DTMF trees, while unconstrained LLM bots hallucinate
          interest rates, leak account numbers, or drop frustrated fraud callers without context.
        </p>
      </section>

      <SectionLabel>three invariants</SectionLabel>

      <div className="grid gap-px bg-line md:grid-cols-3">
        {[
          {
            n: "01",
            title: "Deterministic Policy Gate",
            body: "The LLM never decides what an authenticated caller can access. A plain-code PolicyGate enforces Tier 0 (KB), Tier 1 (OTP), and Tier 2 (OTP + Debit Last-4).",
          },
          {
            n: "02",
            title: "PII Masking at Ingestion",
            body: "Account numbers, card digits, and OTPs are redacted before entering logs or analytics. Only masked tokens and SHA-256 hash-chained events persist.",
          },
          {
            n: "03",
            title: "Zero-Repeat Handoff",
            body: "When a caller reports fraud or hits friction, the Control Room receives a priority-scored context packet — language, verified tier, and turn summary.",
          },
        ].map((item, i) => (
          <Reveal key={item.n} delay={i * 70} className="bg-paper">
            <div className="card-lift h-full rounded-[4px] p-6">
              <div className="font-mono text-[11px] font-semibold text-au-orange">{item.n}</div>
              <h2 className="mt-2 font-display text-[19px] font-semibold tracking-[-0.02em] text-ink">
                {item.title}
              </h2>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-inksoft">{item.body}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 border-t border-line pt-8">
        <InkButton variant="au" onClick={() => onEnter("agent")} arrow>
          Try the call counter
        </InkButton>
        <GhostButton onClick={() => onEnter("merchant")} variant="ink">
          Inspect the control room
        </GhostButton>
      </div>
    </div>
  );
}
