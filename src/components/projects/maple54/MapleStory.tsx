import { Scene } from "@/components/site/Scene";
import { Built } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { FrontPage } from "./FrontPage";

const project = projects.maple54;

/** One page, twenty sections, floor by floor. */
export function MapleStory() {
  return (
    <>
      <section data-scene="maple54" aria-labelledby="maple54-title" className="maple-opening">
        <div data-pass="scene">
          <p className="text-sm text-ice" data-reveal>Client Project. {project.category}</p>
          <h1 id="maple54-title" className="mt-3" data-reveal>Maple 54</h1>
          <p className="lead mt-7 max-w-[30rem]" data-reveal>{project.solution}</p>
        </div>
      </section>

      <FrontPage />

      <Scene scene="maple54-built" side="left" labelledBy="maple54-built-title">
        <h2 id="maple54-built-title" className="heading" data-reveal data-float="title">Everything, one click apart.</h2>
        <Built project={project} />
      </Scene>
    </>
  );
}
