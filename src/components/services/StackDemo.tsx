"use client";

import { useState } from "react";
import { setFocus } from "@/lib/journey";

/** Top to bottom, matching the storeys of the 3D structure. */
const layers = [
  { name: "Reports", detail: "Turns stored data into something a person can act on.", group: 7 },
  { name: "Interface", detail: "The screens people actually use, shaped around their task.", group: 6 },
  { name: "Authentication", detail: "Makes sure each person sees only what they should.", group: 4 },
  { name: "API", detail: "One clear contract between the interface and everything behind it.", group: 3 },
  { name: "Business logic", detail: "The rules of the operation, written once and kept in one place.", group: 2 },
  { name: "Database", detail: "Records that stay organised, consistent and easy to retrieve.", group: 0 },
];

/** Take the building apart, storey by storey. */
export function StackDemo() {
  const [open, setOpen] = useState(1);

  return (
    <ul className="max-w-[30rem]">
      {layers.map(({ name, detail, group }, i) => {
        const active = open === i;
        const select = () => {
          setOpen(i);
          setFocus(group);
        };
        return (
          <li key={name} className="transition-[margin] duration-700 ease-out" style={{ marginLeft: `${i * 0.9}rem` }}>
            <button
              type="button"
              aria-expanded={active}
              onClick={select}
              onPointerEnter={(event) => event.pointerType === "mouse" && select()}
              onPointerLeave={() => setFocus(-1)}
              className={`w-full border-l px-5 py-3 text-left transition-colors duration-300 ${active ? "border-ice bg-ice/8" : "border-white/20 hover:border-white/60"}`}
            >
              <span className={active ? "text-white" : "text-mist"}>{name}</span>
              <span className={`grid transition-[grid-template-rows] duration-500 ease-out ${active ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <span className={`overflow-hidden text-sm text-mist ${active ? "" : "invisible"}`}>
                  <span className="block pt-1.5">{detail}</span>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
