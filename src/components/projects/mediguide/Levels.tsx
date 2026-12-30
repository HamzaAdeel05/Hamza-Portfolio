"use client";

import { useState } from "react";
import { setParam } from "@/lib/journey";
import { Act, goToStep, stepAt } from "../Act";

/** The app's four levels. The sentences are its own, from render_urgency_display and EMERGENCY_WARNING. */
const levels = [
  { name: "Low", says: "Self-care and monitoring may be appropriate." },
  { name: "Medium", says: "The symptoms described warrant professional medical evaluation within a reasonable timeframe." },
  { name: "High", says: "Please seek medical attention promptly." },
  { name: "Emergency", says: "Seek emergency medical help immediately." },
];

/** The word grows heavier and the water warmer, as far as the answer calls for. */
export function Levels() {
  const [level, setLevel] = useState(0);

  return (
    <Act
      scene="mediguide-levels"
      screens={4.5}
      labelledBy="mediguide-levels-title"
      className="levels"
      onProgress={(progress) => {
        setLevel(stepAt(progress, levels.length));
        setParam("mediguide-levels", progress);
      }}
    >
      {levels.map(({ name }, i) => <div key={name} aria-hidden className="levels-water" data-level={i} data-here={i === level} />)}
      <h2 id="mediguide-levels-title" className="levels-title">Every answer begins with how soon to act.</h2>
      <div className="levels-stage">
        {levels.map(({ name, says }, i) => (
          <div key={name} className="level" data-level={i} data-here={i === level} aria-hidden={i !== level}>
            <h3>{name}</h3>
            <p className="lead">“{says}”</p>
          </div>
        ))}
      </div>
      <div className="levels-foot">
        <div role="group" aria-label="Urgency levels" className="flex flex-wrap gap-x-6 gap-y-1">
          {levels.map(({ name }, i) => (
            <button key={name} type="button" className="tab" aria-pressed={i === level} onClick={(event) => goToStep(event.currentTarget, i, levels.length)}>
              {name}
            </button>
          ))}
        </div>
        <p className="text-sm text-mist">The app&apos;s own words. The model picks the level; the sentence that goes with it is fixed.</p>
      </div>
    </Act>
  );
}
