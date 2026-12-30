"use client";

import { useState } from "react";
import { setParam } from "@/lib/journey";
import { Act, goToStep, stepAt } from "../Act";
import { Screen } from "../Screen";

/**
 * Typed into the real app. The replies are in the format its server asks the
 * model for; `from` is the button on the screen that would have done the same.
 */
const asked = [
  { name: "Talk", file: "talk", said: "Hi", reply: "Heyyyy! What's poppin'?", action: false, text: "Small talk gets words back. It was told to be playful.", from: "50% 50%", alt: "A conversation in OneGPT, in the light theme" },
  { name: "Go dark", file: "dark", said: "Change the theme into dark", reply: '{ "action": "changeTheme",\n  "parameters": { "theme": "dark" } }', action: true, text: "A request gets no words at all. An instruction comes back, and the page follows it.", from: "92.7% 92.8%", alt: "The same conversation after asking for the dark theme: the page is black" },
  { name: "Go light", file: "light", said: "change it back to white", reply: '{ "action": "changeTheme",\n  "parameters": { "theme": "light" } }', action: true, text: "Nobody said “light”, or what “it” was. The model worked out both.", from: "92.7% 92.8%", alt: "The conversation back in the light theme, after asking for white" },
  { name: "Add a to-do", file: "todo", said: "Add todo, Project management", reply: '{ "action": "addTodo",\n  "parameters": { "todo": "Project management" } }', action: true, text: "The same path, to another part of the page. The to-do is on the list.", from: "84.7% 92.9%", alt: "OneGPT's to-do list, open, with the new to-do on it" },
];

/** Each answer spreads over the screen from the button it stands in for. */
export function Asked() {
  const [step, setStep] = useState(0);

  return (
    <Act
      scene="onegpt-asked"
      screens={5}
      labelledBy="onegpt-asked-title"
      className="asked"
      onProgress={(progress) => {
        const next = stepAt(progress, asked.length);
        setStep(next);
        // Loose words while it talks; in order once there is something to do.
        const t = Math.min(1, Math.max(0, (progress - 0.2) / 0.1));
        setParam("onegpt-asked", t / 2);
      }}
    >
      <h2 id="onegpt-asked-title" className="sr-only">Four messages, and what each one did</h2>
      <div className="asked-screens">
        {asked.map(({ file, alt, from }, i) => (
          <div key={file} data-here={i <= step} aria-hidden={i !== step} style={{ "--from": from } as React.CSSProperties}>
            <Screen
              wide={{ src: `/projects/onegpt/${file}.webp`, width: 900, height: 630 }}
              narrow={{ src: `/projects/onegpt/${file}-narrow.webp`, width: 520, height: 630 }}
              alt={alt}
              sizes="52vw"
            />
          </div>
        ))}
      </div>
      <div className="asked-words">
        <div className="asked-steps">
          {asked.map(({ name, said, reply, action, text }, i) => (
            <div key={name} data-here={i === step} aria-hidden={i !== step}>
              <h3 className="heading">“{said}”</h3>
              {action ? <pre className="asked-reply"><code>{reply}</code></pre> : <p className="asked-reply">{reply}</p>}
              <p className="body">{text}</p>
            </div>
          ))}
        </div>
        <div role="group" aria-label="Messages" className="flex flex-wrap gap-x-6 gap-y-1">
          {asked.map(({ name }, i) => (
            <button key={name} type="button" className="tab" aria-pressed={i === step} onClick={(event) => goToStep(event.currentTarget, i, asked.length)}>
              {name}
            </button>
          ))}
        </div>
      </div>
    </Act>
  );
}
