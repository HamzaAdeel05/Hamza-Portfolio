"use client";

import { useState } from "react";
import { Screen } from "../Screen";

const parts = [
  { name: "Summary", file: "summary", text: "What was described, set out so it can be read back to a doctor.", alt: "The Summary tab: urgency level low, with the sample patient's age, severity, symptoms and duration" },
  { name: "Conditions", file: "conditions", text: "Possibilities with a reason for each, under a reminder that none is a diagnosis.", alt: "The Possible Conditions tab, marked as not confirmed diagnoses" },
  { name: "Next steps", file: "steps", text: "What to do from here, beside questions to take to an appointment.", alt: "The Next Steps and Questions tab, in two columns" },
  { name: "Warning signs", file: "signs", text: "Signs that mean the waiting stops.", alt: "The Warning Signs tab, in red" },
];

export function Results() {
  const [chosen, setChosen] = useState(0);
  const { file, text, alt } = parts[chosen];
  return (
    <div className="mt-8" data-reveal>
      <div role="group" aria-label="Parts of the answer" className="flex flex-wrap gap-x-6 gap-y-1">
        {parts.map(({ name }, i) => (
          <button key={name} type="button" className="tab" aria-pressed={i === chosen} onClick={() => setChosen(i)}>{name}</button>
        ))}
      </div>
      <Screen
        className="mt-5"
        wide={{ src: `/projects/mediguide/${file}.webp`, width: 1200, height: 960 }}
        narrow={{ src: `/projects/mediguide/${file}-narrow.webp`, width: 840, height: 1050 }}
        alt={alt}
        sizes="44vw"
      />
      <p aria-live="polite" className="body mt-4">{text}</p>
      <p className="mt-2 text-xs text-mist">The real interface with a sample entry. Placeholder lines stand where the AI&apos;s answer appears.</p>
    </div>
  );
}
