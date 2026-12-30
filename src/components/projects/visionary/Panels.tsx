"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { setParam } from "@/lib/journey";
import { Act, goToStep, stepAt } from "../Act";

/** Crops of the real interface, and how far the face turns to look at each. */
const panels = [
  { name: "Speak", title: "Speak to it.", text: "Real-time voice processing carries the conversation. The microphone and the interrupt button stay within reach.", src: "panel-voice", width: 682, height: 94, alt: "The microphone and interrupt buttons", gaze: 0.8 },
  { name: "Ask", title: "Or give it something to work with.", text: "Type a command or a question, or hand it a file or a folder.", src: "panel-command", width: 666, height: 486, alt: "The command panel: a place to drop files and a field for commands or questions", gaze: 0.66 },
  { name: "Systems", title: "It lives on the desktop.", text: "Live processor and memory readings sit beside the conversation.", src: "panel-systems", width: 586, height: 548, alt: "The systems panel, with gauges for CPU and memory", gaze: 0.86 },
  { name: "Status", title: "It tells you what it's running.", text: "Uptime, network, platform, engine and voice are always in view.", src: "panel-status", width: 586, height: 550, alt: "The status panel, listing uptime, processes, network, platform, engine and voice", gaze: 0.72 },
];

export function Panels() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    setParam("visionary", 0.5);
    setParam("visionary-built", 0.36);
    setParam("visionary-panels", panels[step].gaze);
  }, [step]);

  return (
    <Act scene="visionary-panels" screens={4} labelledBy="visionary-panels-title" className="panels" onProgress={(p) => setStep(stepAt(p, panels.length))}>
      <h2 id="visionary-panels-title" className="sr-only">The interface</h2>
      <div className="panels-stage">
        {panels.map(({ name, title, text, src, width, height, alt }, i) => (
          <div key={name} className="panels-one" data-state={i === step ? "here" : i < step ? "past" : "ahead"} aria-hidden={i !== step}>
            <Image src={`/projects/visionary/${src}.webp`} alt={alt} width={width} height={height} sizes="(min-aspect-ratio: 11/10) 36vw, 88vw" />
            <h3 className="heading">{title}</h3>
            <p className="body mt-3 max-w-[27rem]">{text}</p>
          </div>
        ))}
      </div>
      <div role="group" aria-label="Parts of the interface" className="panels-tabs">
        {panels.map(({ name }, i) => (
          <button key={name} type="button" aria-pressed={i === step} className="tab" onClick={(event) => goToStep(event.currentTarget, i, panels.length)}>
            {name}
          </button>
        ))}
      </div>
    </Act>
  );
}
