"use client";

import { useState, type CSSProperties } from "react";
import { Act, goToStep, stepAt } from "../Act";
import { Screen } from "../Screen";

type Box = [x: number, y: number, width: number, height: number];

/** The research capture in its own units, and where each kind of finding lies. */
const WIDE = [964, 661.5];
const NARROW = [454, 1003.5];
const steps: { name: string; title: string; text: string; wide?: Box; narrow?: Box }[] = [
  { name: "Find", title: "First, who is there.", text: "A search by trade and place gathers businesses into one list, with whatever each source knows about them." },
  { name: "Read", title: "Then, what they say.", text: "Insight reads a company's website and keeps the sentence that matters, along with the page it came from.", wide: [10, 418, 944, 86], narrow: [6, 618, 442, 126] },
  { name: "Weigh", title: "What that might mean.", text: "A stated fact can suggest an opportunity. It's marked as a possibility until a person confirms it.", wide: [480, 506, 472, 153], narrow: [6, 848, 442, 152] },
  { name: "Admit", title: "And what nobody knows.", text: "If the website doesn't say, the record says so. Unknown is an answer; a guess isn't.", wide: [632, 341, 320, 76], narrow: [6, 562, 442, 54] },
];

const place = (box: Box, [w, h]: number[], name: string) => ({
  [`--${name}-x`]: `${(box[0] / w) * 100}%`,
  [`--${name}-y`]: `${(box[1] / h) * 100}%`,
  [`--${name}-w`]: `${(box[2] / w) * 100}%`,
  [`--${name}-h`]: `${(box[3] / h) * 100}%`,
});

/** The current brings up one real screen after another, then looks closer. */
export function Research() {
  const [step, setStep] = useState(0);
  const looked = steps[Math.max(1, step)];
  const lens = { ...place(looked.wide!, WIDE, "wide"), ...place(looked.narrow!, NARROW, "narrow") } as CSSProperties;

  return (
    <Act scene="insight-research" screens={4.4} labelledBy="insight-research-title" className="research" onProgress={(p) => setStep(stepAt(p, steps.length))}>
      <h2 id="insight-research-title" className="sr-only">From search to evidence</h2>
      <div className="research-screens">
        <div className="research-screen" data-state={step === 0 ? "here" : "past"}>
          <Screen wide={{ src: "/projects/insight/businesses.webp", width: 1600, height: 1000 }} narrow={{ src: "/projects/insight/businesses-narrow.webp", width: 840, height: 1050 }} alt="Insight's list of eight sample businesses, with address, phone, website and source" />
        </div>
        <div className="research-screen is-findings" data-state={step === 0 ? "ahead" : "here"}>
          <div className="research-window">
          <div className="research-sheet" style={lens}>
            <Screen wide={{ src: "/projects/insight/findings.webp", width: 1640, height: 1125 }} narrow={{ src: "/projects/insight/findings-narrow.webp", width: 820, height: 1812 }} alt="Insight's research on a sample dental clinic: services, evidence from its website, a possible opportunity and what is unknown" />
            <span aria-hidden className="research-lens" />
          </div>
          </div>
        </div>
      </div>
      <div className="research-words">
        <div className="relative">
          {steps.map(({ name, title, text }, i) => (
            <div key={name} className="research-step" data-state={i === step ? "here" : i < step ? "past" : "ahead"} aria-hidden={i !== step}>
              <h3 className="heading">{title}</h3>
              <p className="body mt-4">{text}</p>
            </div>
          ))}
        </div>
        <div role="group" aria-label="Stages of research" className="mt-6 flex gap-6">
          {steps.map(({ name }, i) => (
            <button key={name} type="button" aria-pressed={i === step} className="tab" onClick={(event) => goToStep(event.currentTarget, i, steps.length)}>
              {name}
            </button>
          ))}
        </div>
      </div>
    </Act>
  );
}
