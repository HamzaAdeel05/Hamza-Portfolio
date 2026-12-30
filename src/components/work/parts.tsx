import type { ReactNode } from "react";
import { Details } from "@/components/site/Details";
import { ExternalLinks } from "@/components/site/ExternalLinks";
import type { Project } from "@/lib/content";

export function Title({ project }: { project: Project }) {
  return (
    <div>
      <h1 id={`${project.id}-title`} className="display" data-reveal data-float="title">
        {project.title}
      </h1>
      <p className="mt-4 text-ice" data-reveal>
        {project.category}
      </p>
    </div>
  );
}

export function Statement({ label, strong = false, children }: { label: string; strong?: boolean; children: ReactNode }) {
  return (
    <div data-reveal>
      <h2 className="mb-2 text-sm text-mist">{label}</h2>
      <p className={strong ? "lead" : "body max-w-[34rem]"}>{children}</p>
    </div>
  );
}

/** What it was worth, how it was made, what it does and where to see it. */
export function Built({ project }: { project: Project }) {
  return (
    <div className="mt-16 max-w-[34rem]">
      <Statement label="In practice" strong>{project.value}</Statement>
      <div className="mt-10">
        <Details title={project.detail.title}>
          {project.detail.passages.map(({ label, text }) => (
            <div key={label}>
              <h3 className="text-sm text-ice">{label}</h3>
              <p className="body mt-1.5">{text}</p>
            </div>
          ))}
        </Details>
      </div>
      <dl data-reveal className="grid border-t border-white/12 pt-6 gap-x-10 gap-y-5 text-[0.95rem] sm:grid-cols-2">
        <div>
          <dt className="text-sm text-mist">Built with</dt>
          <dd className="mt-1.5 leading-relaxed text-white">{project.built}</dd>
        </div>
        <div>
          <dt className="text-sm text-mist">Key capabilities</dt>
          <dd className="mt-1.5">
            <ul className="space-y-1 leading-relaxed text-white">
              {project.capabilities.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </dd>
        </div>
      </dl>
      <div className="mt-6" data-reveal>
        <ExternalLinks links={project.links} about={project.title} />
      </div>
    </div>
  );
}

/** The story that leads up to a project's exhibit. */
export function Before({ project }: { project: Project }) {
  return project.before.map(({ label, text }) => <Statement key={label} label={label}>{text}</Statement>);
}
