import { Scene } from "@/components/site/Scene";
import { Before, Built, Statement } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { Asked } from "./Asked";

const project = projects.onegpt;

/** What is said on one side, what happens on the other. */
export function OnegptStory() {
  return (
    <>
      <section data-scene="onegpt" aria-labelledby="onegpt-title" className="onegpt-opening">
        <div data-pass="scene">
          <h1 id="onegpt-title" data-reveal>OneGPT</h1>
          <p className="onegpt-line" data-reveal>Say it, and the page does it.</p>
          <p className="mt-6 text-sm text-ice" data-reveal>Example Project. {project.category}</p>
        </div>
      </section>

      <Asked />

      <Scene scene="onegpt-built" side="right" labelledBy="onegpt-built-title">
        <h2 id="onegpt-built-title" className="heading" data-reveal data-float="title">Words in, actions out.</h2>
        <div className="mt-8 space-y-10">
          <Statement label="What it does" strong>{project.solution}</Statement>
          <Before project={project} />
        </div>
        <Built project={project} />
      </Scene>
    </>
  );
}
