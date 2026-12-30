"use client";

import { useRef, useState } from "react";
import { setParam } from "@/lib/journey";
import { Act } from "../Act";

const INCOME = 5200;
/** The sample month entered in the app's own capture. */
const expenses = [
  ["Housing and rent", 1400], ["Food", 600], ["Transportation", 250], ["Utilities", 220],
  ["Education", 150], ["Healthcare", 100], ["Entertainment", 180], ["Loan and debt", 500],
] as const;
const format = (value: number) => Math.round(value).toLocaleString("en-US");
/** The last part of the act is for looking at what is left. */
const SPENT = 0.8;

/** The month is paid for, line by line, and the market behind it falls with the balance. */
export function MonthlySum() {
  const figure = useRef<HTMLSpanElement>(null);
  const [paid, setPaid] = useState(0);

  return (
    <Act
      scene="finwise-sum"
      screens={5}
      labelledBy="finwise-sum-title"
      className="sum"
      onProgress={(progress) => {
        const at = Math.min(1, progress / SPENT) * expenses.length;
        let left = INCOME;
        expenses.forEach(([, cost], i) => (left -= cost * Math.min(1, Math.max(0, at - i))));
        if (figure.current) figure.current.textContent = format(left);
        setPaid(Math.floor(at + 1e-6));
        setParam("finwise-sum", left / INCOME);
      }}
    >
      <h2 id="finwise-sum-title" className="sr-only">One month, worked out in Python</h2>
      <div className="sum-body">
        <p className="text-sm text-ice">{paid === expenses.length ? "Left at the end of the month" : "Income, less each expense"}</p>
        <p aria-hidden className="sum-figure"><span ref={figure}>{format(INCOME)}</span></p>
        <ol className="sum-lines">
          {expenses.map(([name, cost], i) => (
            <li key={name} data-paid={i < paid}>
              <span>{name}</span>
              <span>−{format(cost)}</span>
            </li>
          ))}
        </ol>
        <p className="sum-end body" data-here={paid === expenses.length}>
          1,800 remains, and 65.4% was spent. Plain Python arrives at both. The language model is handed the results.
        </p>
      </div>
    </Act>
  );
}
