"use client";

import { useEffect, useState } from "react";
import { setParam } from "@/lib/journey";

/** The data flow documented in the MediGuide AI repository. */
const flow = [
  { name: "Form", detail: "A person describes how they feel: age, symptoms, duration, severity, conditions and medication." },
  { name: "Validate", detail: "The information is checked before anything is sent to a model." },
  { name: "Prompt", detail: "Reusable templates combine the details with strict safety rules: never claim a diagnosis, always point to a professional." },
  { name: "Cache", detail: "If the same question was answered before, the stored answer is reused, from memory or from disk." },
  { name: "Model", detail: "A LangChain chain asks the language model for a structured assessment." },
  { name: "Structure", detail: "The reply is read as data: a summary, an urgency level, next steps, questions for a doctor and warning signs." },
  { name: "Stream", detail: "Guidance appears as it is written, so nobody waits in front of a blank screen." },
  { name: "Dashboard", detail: "Everything arrives in one calm view, with urgency marked low, medium, high or emergency." },
];

/** Follow one question along the strand, from symptom to guidance. */
export function MediguideExhibit() {
  const [step, setStep] = useState(0);

  useEffect(() => setParam("mediguide-built", step / (flow.length - 1)), [step]);

  return (
    <div>
      <p id="mediguide-flow" className="text-sm text-mist">Drag to follow a question through the assistant</p>
      <input
        type="range"
        min={0}
        max={flow.length - 1}
        value={step}
        aria-labelledby="mediguide-flow"
        aria-valuetext={flow[step].name}
        onChange={(event) => setStep(Number(event.target.value))}
        className="range mt-3"
      />
      <div aria-hidden className="mt-2 hidden justify-between text-xs lg:flex">
        {flow.map(({ name }, i) => (
          <span key={name} className={`transition-colors duration-500 ${i === step ? "text-white" : "text-mist"}`}>{name}</span>
        ))}
      </div>
      <div aria-live="polite" className="mt-9 min-h-56 space-y-4">
        <p key={`${step}-name`} className="answer heading border-0! py-0!">{flow[step].name}</p>
        <p key={`${step}-detail`} className="answer lead border-0! py-0!">{flow[step].detail}</p>
      </div>
      <p className="mt-4 text-sm text-mist">MediGuide AI is an educational prototype, not a medical device.</p>
    </div>
  );
}
