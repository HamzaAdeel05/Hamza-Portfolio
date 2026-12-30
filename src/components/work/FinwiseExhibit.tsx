"use client";

import { useEffect, useState } from "react";
import { setParam } from "@/lib/journey";

const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max));

/** The scoring used by FinWise (src/financial_calculator.py). */
function analyse(income: number, living: number, debt: number, savings: number) {
  const share = (value: number) => (value / income) * 100;
  const expenses = living + debt;
  const remaining = income - expenses;
  const score =
    (clamp(share(savings), 30) / 30) * 35 +
    (clamp(share(remaining), 30) / 30) * 25 +
    (clamp(100 - share(expenses), 30) / 30) * 25 +
    (clamp(100 - share(debt), 20) / 20) * 15;
  return { remaining, savings: share(savings), expenses: share(expenses), debt: share(debt), score: Math.round(clamp(score, 100)) };
}

const controls = [
  { key: "income", label: "Monthly income", min: 1000, max: 10000 },
  { key: "living", label: "Living costs", min: 0, max: 8000 },
  { key: "debt", label: "Debt payments", min: 0, max: 4000 },
  { key: "savings", label: "Savings", min: 0, max: 4000 },
] as const;

const format = (value: number) => value.toLocaleString("en-US");

/** Move the money and the whole market of light responds. */
export function FinwiseExhibit() {
  const [values, setValues] = useState({ income: 5200, living: 2900, debt: 500, savings: 900 });
  const result = analyse(values.income, values.living, values.debt, values.savings);

  useEffect(() => setParam("finwise-built", result.score / 100), [result.score]);

  return (
    <div className="max-w-[36rem]">
      <div className="flex items-end justify-between gap-8">
        <output aria-label="Preliminary score" className="text-[clamp(5rem,9vw,10rem)] leading-[0.8] font-extralight tracking-[-0.06em] text-white tabular-nums">
          {result.score}
        </output>
        <p className="max-w-[13rem] text-sm leading-relaxed text-mist">
          Educational preliminary score out of 100, using FinWise&apos;s own calculation.
        </p>
      </div>
      <div className="mt-10 space-y-3">
        {controls.map(({ key, label, min, max }) => (
          <label key={key} className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-4 text-sm text-mist">
            {label}
            <input type="range" className="range" min={min} max={max} step={100} value={values[key]} onChange={(event) => setValues({ ...values, [key]: Number(event.target.value) })} />
            <span className="text-right text-white tabular-nums">{format(values[key])}</span>
          </label>
        ))}
      </div>
      <dl className="mt-8 grid grid-cols-3 gap-6">
        {([["Savings ratio", result.savings], ["Expense ratio", result.expenses], ["Debt ratio", result.debt]] as const).map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-mist">{label}</dt>
            <dd className="mt-1 text-2xl font-light text-white tabular-nums">{value.toFixed(1)}%</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm leading-relaxed text-mist">
        {result.remaining < 0
          ? `Spending is ${format(-result.remaining)} above income.`
          : `${format(result.remaining)} is left after expenses.`}{" "}
        In the app, AI then explains the figures in words. Example values, not financial advice.
      </p>
    </div>
  );
}
