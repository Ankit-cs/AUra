"use client";

import { useState } from "react";
import { CountUp, ManifestRow, MeterBar, SectionLabel, Stamp } from "./bits";

const AI_COST_PER_MIN_INR = 1.75; // Architecture spec §5: ₹1.40–2.10/min all-in

export function RoiCalculator() {
  const [monthlyCalls, setMonthlyCalls] = useState(50000);
  const [avgMinutes, setAvgMinutes] = useState(3.5);
  const [humanCostPerMin, setHumanCostPerMin] = useState(11.5);
  const [containmentPct, setContainmentPct] = useState(82);

  const totalMinutes = monthlyCalls * avgMinutes;
  const containedMinutes = totalMinutes * (containmentPct / 100);
  const escalatedMinutes = totalMinutes - containedMinutes;

  const baselineHumanCost = Math.round(totalMinutes * humanCostPerMin);
  const auraCost = Math.round(containedMinutes * AI_COST_PER_MIN_INR + escalatedMinutes * humanCostPerMin);
  const monthlySavings = Math.max(0, baselineHumanCost - auraCost);
  const annualSavings = monthlySavings * 12;
  const reductionPct = baselineHumanCost > 0 ? Math.round((monthlySavings / baselineHumanCost) * 100) : 0;

  return (
    <div className="doc p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <SectionLabel>unit economics &amp; roi calculator</SectionLabel>
          <h2 className="mt-2 font-display text-[20px] font-semibold tracking-[-0.02em] text-ink">
            Inbound Contact Center Savings
          </h2>
        </div>
        <Stamp kind="cleared" animate={false}>
          {reductionPct}% COST REDUCTION
        </Stamp>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {/* Controls */}
        <div className="space-y-4">
          <SliderRow
            label="Monthly inbound calls"
            valueDisplay={monthlyCalls.toLocaleString("en-IN")}
            min={5000}
            max={250000}
            step={5000}
            value={monthlyCalls}
            onChange={setMonthlyCalls}
          />
          <SliderRow
            label="Avg handle time (min)"
            valueDisplay={`${avgMinutes.toFixed(1)} min`}
            min={1.5}
            max={8}
            step={0.5}
            value={avgMinutes}
            onChange={setAvgMinutes}
          />
          <SliderRow
            label="Human agent cost / min"
            valueDisplay={`₹${humanCostPerMin.toFixed(2)}`}
            min={6}
            max={25}
            step={0.5}
            value={humanCostPerMin}
            onChange={setHumanCostPerMin}
          />
          <SliderRow
            label="AUra containment rate"
            valueDisplay={`${containmentPct}%`}
            min={50}
            max={95}
            step={1}
            value={containmentPct}
            onChange={setContainmentPct}
          />
        </div>

        {/* Output */}
        <div className="flex flex-col justify-between rounded-[4px] border border-line bg-paper2 p-4">
          <div>
            <div className="label-caps">projected monthly savings</div>
            <div className="mt-1.5 font-display text-[34px] font-semibold tracking-[-0.03em] text-cleared">
              <CountUp value={monthlySavings} format={(n) => `₹${Math.round(n).toLocaleString("en-IN")}`} />
            </div>
            <p className="mt-1 font-mono text-[11px] text-inksoft">
              annualized: ₹{annualSavings.toLocaleString("en-IN")} / yr · AUra rate ₹{AI_COST_PER_MIN_INR.toFixed(2)}/min
            </p>
          </div>

          <div className="mt-5 space-y-1.5 border-t border-line pt-4">
            <MeterBar
              label="Human baseline"
              value={baselineHumanCost}
              max={baselineHumanCost}
              kind="refused"
              right={`₹${(baselineHumanCost / 100000).toFixed(1)}L`}
            />
            <MeterBar
              label="With AUra"
              value={auraCost}
              max={baselineHumanCost}
              kind="cleared"
              right={`₹${(auraCost / 100000).toFixed(1)}L`}
            />
          </div>

          <div className="mt-4 border-t border-line pt-2">
            <ManifestRow left="Total monthly minutes" right={`${Math.round(totalMinutes).toLocaleString("en-IN")} min`} mono />
            <ManifestRow left="AI-contained minutes" right={`${Math.round(containedMinutes).toLocaleString("en-IN")} min`} mono />
          </div>
        </div>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  valueDisplay,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between text-[12.5px]">
        <span className="text-inksoft">{label}</span>
        <span className="tnum font-mono font-medium text-ink">{valueDisplay}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink/15 accent-ink"
      />
    </label>
  );
}
