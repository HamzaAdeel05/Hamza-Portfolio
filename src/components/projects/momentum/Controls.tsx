"use client";

import { useState } from "react";
import { Screen } from "../Screen";

const controls = [
  { name: "Check", file: "review", text: "Every value read from the form opens in an editable field.", alt: "The review screen: extracted sample values in editable fields" },
  { name: "Correct", file: "correct", text: "Here, the answer that couldn't be read is typed in by hand.", alt: "The sewerage field selected, with a value typed in" },
  { name: "Add", file: "add", text: "A property can have more than one owner or renter. Add one, or take one out.", alt: "A second owner added to the same property" },
  { name: "Manage", file: "saved", text: "Saved properties can be searched, edited, deleted, restored and exported.", alt: "The saved properties table, with sample records and buttons to edit, delete and export" },
];

/** The software's own screens, one job at a time. */
export function Controls() {
  const [chosen, setChosen] = useState(0);
  const { file, text, alt } = controls[chosen];
  return (
    <div className="controls" data-reveal>
      <div role="group" aria-label="What staff can do" className="controls-tabs">
        {controls.map(({ name }, i) => (
          <button key={name} type="button" aria-pressed={i === chosen} onClick={() => setChosen(i)} className="controls-tab">
            {name}
          </button>
        ))}
        <p className="body mt-5" aria-live="polite">{text}</p>
      </div>
      <Screen
        key={file}
        className="controls-screen"
        wide={{ src: `/projects/momentum/${file}.webp`, width: 1728, height: 1080 }}
        narrow={{ src: `/projects/momentum/${file}-narrow.webp`, width: 840, height: 960 }}
        alt={alt}
        sizes="62vw"
      />
    </div>
  );
}
