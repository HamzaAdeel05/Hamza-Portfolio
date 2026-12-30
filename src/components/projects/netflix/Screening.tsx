"use client";

import Image from "next/image";
import { useState } from "react";
import { Act, goToStep, stepAt } from "../Act";

type Shot = { name: string; src: string; staged?: boolean; source: string; line: string; alt: string };

/** The app's own path, in order. Each subtitle says where the picture comes from. */
const shots: Shot[] = [
  { name: "Sign in", src: "signin", source: "Live, from my API", line: "An email address is enough. The API looks for the account, or makes one.", alt: "The sign-in page, asking for an email address" },
  { name: "Plan", src: "plans", staged: true, source: "Written into the front end", line: "Four plans to choose from. They change the page, not the price.", alt: "Four subscription plans side by side" },
  { name: "Pay", src: "stripe", source: "Live, from Stripe in test mode", line: "Then Stripe takes over, with a checkout page of its own. No real money moves.", alt: "Stripe's hosted checkout, marked Sandbox, for a one-time payment of 250 rupees" },
  { name: "Profile", src: "profiles", staged: true, source: "Written into the front end", line: "Who's watching? Four profiles, for the look of it.", alt: "Four viewer profiles under the question Who's watching?" },
  { name: "Browse", src: "browse", source: "Live, from a film API", line: "Every poster on this wall arrived in one request.", alt: "A grid of film posters, one of them opened by hovering" },
  { name: "Details", src: "details", source: "Live, from a film API", line: "The story, the release date and the cast come with it.", alt: "The details of one film, with its description and cast" },
  { name: "Watch", src: "player", staged: true, source: "One open film, for every title", line: "The player is real. Its controls are my own.", alt: "The video player, showing the opening of an open film" },
];

export function Screening() {
  const [shot, setShot] = useState(0);
  const [open, setOpen] = useState(false);

  return (
    <Act
      scene="netflix-film"
      screens={6}
      labelledBy="netflix-film-title"
      className="film"
      onProgress={(progress) => {
        setOpen(progress > 0);
        setShot(stepAt(progress, shots.length));
      }}
    >
      <h2 id="netflix-film-title" className="sr-only">The app, from sign-in to film</h2>
      <div className="film-screen" data-open={open}>
        {shots.map(({ src, alt }, i) => (
          <div key={src} className="film-shot" data-here={i === shot} aria-hidden={i !== shot}>
            <Image src={`/projects/netflix/${src}.webp`} alt={alt} width={1600} height={740} sizes="(min-aspect-ratio: 11/10) 82vw, 100vw" />
          </div>
        ))}
      </div>
      <div className="film-lines">
        {shots.map(({ name, source, line, staged = false }, i) => (
          <p key={name} className="film-line" data-here={i === shot} data-staged={staged} aria-hidden={i !== shot}>
            <span>{source}</span>
            {line}
          </p>
        ))}
      </div>
      <div role="group" aria-label="Scenes" className="film-cues">
        {shots.map(({ name }, i) => (
          <button key={name} type="button" className="tab" aria-pressed={i === shot} onClick={(event) => goToStep(event.currentTarget, i, shots.length)}>
            {name}
          </button>
        ))}
      </div>
    </Act>
  );
}
