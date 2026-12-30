"use client";

import { useEffect, useState } from "react";
import { setFocus } from "@/lib/journey";

const stages = [
  { name: "Discover", note: "A business that fits is found.", field: ["Business", "Example Studio"] },
  { name: "Collect", note: "Details come in from its website and directory listing.", field: ["Website", "studio.example"] },
  { name: "Validate", note: "The record is checked before anyone relies on it.", field: ["Email", "hello@studio.example, valid"] },
  { name: "Record", note: "The lead gets its own place in the CRM.", field: ["Status", "New lead"] },
  { name: "Draft", note: "AI prepares an email for this business.", field: ["Draft", "An idea for Example Studio"] },
  { name: "Send", note: "Someone approves it, and the email goes out.", field: ["Outreach", "Sent"] },
  { name: "Follow up", note: "The next step is organised, not forgotten.", field: ["Next step", "Follow-up scheduled"] },
];

/** One lead crosses the page, gate by gate, and its record fills in. */
export function CuibexExhibit() {
  const [stage, setStage] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (stage < stages.length - 1) {
        setStage(stage + 1);
        setFocus(stage + 1, "cuibex-built");
      } else {
        setRunning(false);
        setFocus(-1, "cuibex-built");
      }
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [running, stage]);

  const visit = (next: number) => {
    setRunning(false);
    setStage(next);
    setFocus(next);
  };

  return (
    <div>
      <ol className="rail">
        {stages.map(({ name }, i) => (
          <li key={name} className="min-w-0 flex-1">
            <button type="button" aria-current={i === stage ? "step" : undefined} onClick={() => visit(i)} className={`rail-stop ${i <= stage ? "is-done" : ""}`}>
              <span>{name}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-10 grid gap-x-[3vw] gap-y-10 xl:grid-cols-[1fr_1.4fr]">
        <div>
          <div aria-live="polite" className="min-h-36">
            <p className="heading">{stages[stage].name}</p>
            <p className="body mt-3">{stages[stage].note}</p>
          </div>
          <button
            type="button"
            className="button mt-4"
            onClick={() => {
              if (running) {
                setRunning(false);
                return;
              }
              setStage(0);
              setFocus(0);
              setRunning(true);
            }}
          >
            {running ? "Pause" : "Send a lead through"}
          </button>
        </div>
        <dl className="border-t border-white/12">
          {stages.map(({ name, field: [label, value] }, i) => (
            <div key={name} className="flex items-baseline justify-between gap-6 border-b border-white/12 py-2 text-sm">
              <dt className="text-mist">{label}</dt>
              <dd className={`text-right transition-all duration-700 ${i <= stage ? "text-white" : "translate-x-3 text-white/0"}`} aria-hidden={i > stage}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-6 text-xs text-mist">Illustration with a made-up business.</p>
    </div>
  );
}
