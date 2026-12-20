"use client";

import { DeskHead, GhostButton, InkButton, ManifestRow, SectionLabel, Stamp } from "./bits";
import { RoutingFlow3D } from "./routing-flow-3d";
import type { View } from "./shell";

export function AgentsPage({ onEnter }: { onEnter: (view: View) => void }) {
  return (
    <div className="space-y-12">
      <section className="max-w-[70ch] pt-4">
        <p className="label-caps">two sides of the counter</p>
        <h1 className="mt-4 font-display text-[clamp(32px,4.5vw,52px)] font-semibold leading-[1.06] tracking-[-0.03em] text-ink">
          The caller’s voice. The supervisor’s desk.
        </h1>
        <p className="mt-5 text-[16px] leading-relaxed text-inksoft">
          AUra separates conversational fluency from banking authority. One side listens in
          natural regional speech; the other enforces policy, audits every turn, and catches
          high-urgency escalations.
        </p>
      </section>

      <SectionLabel>the two desks</SectionLabel>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="doc card-lift flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <DeskHead size={24} className="text-ink" />
                <h2 className="font-display text-[20px] font-semibold text-ink">Caller Voice Counter</h2>
              </div>
              <Stamp kind="cleared" animate={false}>MULTILINGUAL</Stamp>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-inksoft">
              Handles inbound voice and text turns in English, Hindi, Hinglish, Gujarati, Marathi,
              and more. Supports DTMF keypad entry, simulated SMS OTP delivery, and grounded
              knowledge-base answers.
            </p>
            <div className="mt-5 border-t border-line pt-3">
              <ManifestRow left="Speech & Text" right="12 AU Bank languages" />
              <ManifestRow left="Verification" right="OTP + Debit Last-4" />
              <ManifestRow left="DTMF Keypad" right="4–8 digit input" />
              <ManifestRow left="Knowledge Base" right="FD rates · Branches · FAQs" />
            </div>
          </div>
          <div className="mt-6 pt-2">
            <InkButton variant="au" onClick={() => onEnter("agent")} arrow>
              Open Call Counter
            </InkButton>
          </div>
        </div>

        <div className="doc card-lift flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="pulse-dot" />
                <h2 className="font-display text-[20px] font-semibold text-ink">Supervisor Control Room</h2>
              </div>
              <Stamp kind="held" animate={false}>HUMAN DESK</Stamp>
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-inksoft">
              Real-time containment analytics, live active calls, priority-sorted escalation queue
              (FRAUD &amp; high-frustration first), and the tamper-evident SHA-256 audit ledger.
            </p>
            <div className="mt-5 border-t border-line pt-3">
              <ManifestRow left="Escalation Queue" right="Priority-scored handoff" />
              <ManifestRow left="Analytics" right="Containment & latency" />
              <ManifestRow left="Live Monitor" right="Active turn & tier state" />
              <ManifestRow left="Audit Trail" right="SHA-256 hash-chained" />
            </div>
          </div>
          <div className="mt-6 pt-2">
            <GhostButton onClick={() => onEnter("merchant")} variant="ink" className="h-10 px-4">
              Open Control Room →
            </GhostButton>
          </div>
        </div>
      </div>

      <RoutingFlow3D />
    </div>
  );
}
