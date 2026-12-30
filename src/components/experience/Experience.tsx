import { DiveLink } from "@/components/projects/DiveLink";
import { Scene } from "@/components/site/Scene";
import { education, experience } from "@/lib/content";

/** Six lamps on a pier: each lights as its chapter is reached. */
export function Experience() {
  return (
    <Scene scene="experience" id="experience" labelledBy="experience-title">
      <h2 id="experience-title" className="display" data-reveal data-float="title">
        The journey so far
      </h2>
      <ol className="mt-[12svh]">
        {experience.map(({ place, role, when, story, tools, project }, i) => (
          <li key={place} data-focus={i} className="chapter">
            <h3 className="text-[clamp(1.7rem,2.7vw,2.9rem)] leading-tight font-light tracking-[-0.02em] text-white">{place}</h3>
            <p className="mt-2 text-lg text-ice">{role}</p>
            <p className="mt-1 text-sm text-mist">{when}</p>
            <div className="mt-5 max-w-[32rem] space-y-4">
              {story.map((text) => <p key={text} className="body">{text}</p>)}
              {tools && <p className="text-sm text-mist">{tools}</p>}
            </div>
            {project && (
              <DiveLink project={project.href.split("/").at(-1)!} className="nav-link mt-4 py-2 text-sm text-white">
                {project.label}
              </DiveLink>
            )}
          </li>
        ))}
      </ol>
    </Scene>
  );
}

export function Education() {
  return (
    <Scene scene="education" labelledBy="education-title">
      <h2 id="education-title" className="heading" data-reveal data-float="title">
        Education and continuous learning
      </h2>
      <ol className="mt-12">
        {education.map(({ place, study, when, note, items }, i) => (
          <li key={place} data-focus={i} data-reveal className="border-t border-white/12 py-6">
            <h3 className="text-xl text-white">{study}</h3>
            <p className="body mt-1">{place}</p>
            {when && <p className="mt-1 text-sm text-ice">{when}</p>}
            {note && <p className="mt-1 text-sm text-mist">{note}</p>}
            {items && <ul className="mt-2 space-y-1 text-sm text-ice">{items.map((item) => <li key={item}>{item}</li>)}</ul>}
          </li>
        ))}
      </ol>
    </Scene>
  );
}
