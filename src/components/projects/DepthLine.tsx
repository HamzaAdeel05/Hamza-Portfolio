"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { HomeLink } from "@/components/site/HomeLink";
import { choose } from "@/lib/journey";
import { indexOfProject, isStory, showcase, stories } from "@/lib/showcase";
import { DiveLink } from "./DiveLink";

const CLIENTS = showcase.findIndex(({ kind }) => kind === "Client Project");

/** The sounding line: every project at its depth, from any project. */
export function DepthLine() {
  const id = usePathname().split("/").at(-1) ?? "";
  const list = useRef<HTMLDialogElement>(null);
  const at = stories.findIndex((story) => story.id === id);

  // The overview returns to the project that was last read.
  useEffect(() => choose(Math.max(0, indexOfProject(id))), [id]);
  useLayoutEffect(() => {
    const dialog = list.current;
    return () => dialog?.close();
  }, [id]);

  if (at < 0) return null;
  const previous = stories[(at + stories.length - 1) % stories.length];
  const next = stories[(at + 1) % stories.length];

  const marks = (
    <ol className="depth-marks">
      {showcase.map(({ id: project, name }, i) => {
        const label = <span className="depth-name">{name}</span>;
        return (
          <li key={project} className={i === CLIENTS ? "depth-gap" : undefined}>
            {isStory(project)
              ? <DiveLink project={project} aria-current={project === id ? "page" : undefined} className="depth-mark">{label}</DiveLink>
              : <span className="depth-mark is-quiet">{label}<span className="sr-only"> (case study in progress)</span></span>}
          </li>
        );
      })}
    </ol>
  );

  return (
    <nav aria-label="Projects" className="depth-line">
      <div className="depth-side">
        <HomeLink hash="#work" className="depth-back">All projects</HomeLink>
        {marks}
      </div>

      <div className="depth-bar">
        <DiveLink project={previous.id} aria-label={`Previous project: ${previous.name}`} className="depth-step">
          <svg aria-hidden viewBox="0 0 20 10"><path d="M20 5H1M5 1 1 5l4 4" /></svg>
        </DiveLink>
        <button type="button" onClick={() => list.current?.showModal()} aria-haspopup="dialog">
          {stories[at].name}
          <span className="sr-only">, choose another project</span>
        </button>
        <DiveLink project={next.id} aria-label={`Next project: ${next.name}`} className="depth-step">
          <svg aria-hidden viewBox="0 0 20 10"><path d="M0 5h19M15 1l4 4-4 4" /></svg>
        </DiveLink>
      </div>
      <dialog ref={list} aria-label="Projects" className="dive-menu depth-dialog">
        <div className="flex h-11 items-center justify-between">
          <HomeLink hash="#work" className="text-sm text-ice">All projects</HomeLink>
          <button type="button" onClick={() => list.current?.close()} className="menu-trigger">Close</button>
        </div>
        {marks}
      </dialog>
    </nav>
  );
}
