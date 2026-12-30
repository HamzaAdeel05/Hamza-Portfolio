"use client";

import { useEffect, useState } from "react";
import { setFocus } from "@/lib/journey";

const steps = [
  { name: "Read the enquiry", hand: "Someone opens the inbox", auto: "Captured the moment it arrives", group: 0 },
  { name: "Sort it", hand: "Someone decides what it is about", auto: "Classified with AI", group: 1 },
  { name: "Save the contact", hand: "Someone retypes the details", auto: "Written to the CRM", group: 3 },
  { name: "Prepare a reply", hand: "Someone starts from a blank page", auto: "Drafted, ready to review", group: 6 },
  { name: "Remember to follow up", hand: "Someone hopes they remember", auto: "Scheduled", group: 7 },
];

/** Hand each step of a routine over to the machine, then run it. */
export function WorkflowDemo() {
  const [automated, setAutomated] = useState([true, false, false, false, false]);
  const [running, setRunning] = useState(-1);
  const count = automated.filter(Boolean).length;

  useEffect(() => {
    if (running < 0) return;
    setFocus(steps[running].group, "automation");
    const timer = window.setTimeout(() => {
      if (running === steps.length - 1) {
        setRunning(-1);
        setFocus(-1, "automation");
      } else {
        setRunning(running + 1);
      }
      // Manual steps make the whole chain wait.
    }, automated[running] ? 550 : 1700);
    return () => window.clearTimeout(timer);
  }, [running, automated]);

  return (
    <div className="max-w-[34rem]">
      <ol>
        {steps.map(({ name, hand, auto }, i) => (
          <li key={name} className={`flex items-center justify-between gap-6 border-b py-3.5 transition-colors duration-300 ${running === i ? "border-ice" : "border-white/12"}`}>
            <div>
              <p className="text-white">{name}</p>
              <p className={`mt-0.5 text-sm ${automated[i] ? "text-ice" : "text-mist"}`}>{automated[i] ? auto : hand}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={automated[i]}
              aria-label={`Automate: ${name}`}
              onClick={() => setAutomated((current) => current.map((value, j) => (j === i ? !value : value)))}
              className="switch"
            />
          </li>
        ))}
      </ol>
      <div className="mt-6 flex items-center gap-6">
        <button type="button" className="button" disabled={running >= 0} onClick={() => setRunning(0)}>
          {running >= 0 ? "Running" : "Run the workflow"}
        </button>
        <p aria-live="polite" className="text-sm text-mist">
          {count === steps.length ? "Every step runs by itself." : `${steps.length - count} of ${steps.length} steps still wait for a person.`}
        </p>
      </div>
    </div>
  );
}
