"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { setParam } from "@/lib/journey";
import { Act, goToProgress } from "../Act";

const forms = {
  wide: { sharp: "form", blur: "form-blur", width: 1400, height: 2080, sizes: "46vw" },
  tall: { sharp: "form-phone", blur: "form-phone-blur", width: 1091, height: 3857, sizes: "92vw" },
};

const parts = [
  { name: "Patient", from: 0, title: "First, who it is.", text: "A name and an age. The date of the visit fills itself in." },
  { name: "Eyes", from: 0.14, title: "Left eye. Right eye.", text: "Nine examinations, from vision to periphery, with a finding for each side." },
  { name: "Notes", from: 0.53, title: "What was said, and decided.", text: "Complaint, diagnosis and plan each keep a place of their own." },
  { name: "Medication", from: 0.84, title: "In the order it was written.", text: "Medicines are added one at a time, and stay as the doctor listed them." },
];

/** The real form, blurred; a lens passes over it, side to side, as an eye test would. */
export function Lens() {
  const view = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState(0);
  const [clear, setClear] = useState(false);

  const move = (progress: number) => {
    const element = view.current;
    if (!element) return;
    const { offsetWidth: width, offsetHeight: height } = element;
    const page = Array.from(element.querySelectorAll<HTMLElement>(".lens-page")).find((item) => item.offsetHeight > 0);
    const glass = page?.querySelector<HTMLElement>(".lens-glass");
    if (!page || !glass) return;
    const size = glass.offsetWidth;
    const pan = progress * Math.max(0, page.offsetHeight - height);
    const x = width / 2 + Math.sin(progress * Math.PI * 5) * (width - size) * 0.42 - size / 2;
    // Down the page itself, so that it reaches each part as the words do.
    const y = page.offsetHeight * (0.2 + 0.68 * progress) - size / 2;
    page.style.transform = `translate3d(0, ${-pan}px, 0)`;
    glass.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    (glass.firstElementChild as HTMLElement).style.transform = `translate3d(${-x}px, ${-y}px, 0)`;
    setPart(parts.findLastIndex(({ from }) => progress >= from));
    setClear(progress > 0.97);
    setParam("alaya-lens", 0.5 + Math.sin(progress * Math.PI * 5) * 0.4);
  };

  return (
    <Act scene="alaya-lens" screens={5} labelledBy="alaya-lens-title" className="lens" onProgress={move}>
      <h2 id="alaya-lens-title" className="sr-only">The examination form</h2>
      <div ref={view} className="lens-view" data-clear={clear}>
        {(["wide", "tall"] as const).map((shape) => {
          const { sharp, blur, width, height, sizes } = forms[shape];
          const alt = "The empty examination form: patient information, a table for both eyes, clinical notes and medication";
          return (
            <div key={shape} className={`lens-page lens-${shape}`}>
              <Image src={`/projects/alaya/${blur}.webp`} alt="" width={width} height={height} sizes="20vw" />
              <Image className="lens-clear" src={`/projects/alaya/${sharp}.webp`} alt={alt} width={width} height={height} sizes={sizes} />
              <div aria-hidden className="lens-glass">
                <Image src={`/projects/alaya/${sharp}.webp`} alt="" width={width} height={height} sizes={sizes} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="maple-notes lens-notes">
        <div className="relative">
          {parts.map(({ name, title, text }, i) => (
            <div key={name} className="maple-note" data-here={i === part} aria-hidden={i !== part}>
              <h3 className="heading">{title}</h3>
              <p className="body mt-3">{text}</p>
            </div>
          ))}
        </div>
        <div role="group" aria-label="Parts of the form" className="maple-cues">
          {parts.map(({ name, from }, i) => (
            <button key={name} type="button" className="tab" aria-pressed={i === part} onClick={(event) => goToProgress(event.currentTarget, from + 0.08)}>
              {name}
            </button>
          ))}
        </div>
      </div>
    </Act>
  );
}
