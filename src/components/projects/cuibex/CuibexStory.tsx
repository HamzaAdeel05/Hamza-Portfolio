import { Scene } from "@/components/site/Scene";
import { CuibexExhibit } from "@/components/work/CuibexExhibit";
import { Built, Statement } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { Line } from "./Line";

const project = projects.cuibex;

/** Thirteen businesses go in at one end. The visitor travels with them, sideways. */
export function CuibexStory() {
  return (
    <>
      <section data-scene="cuibex" aria-labelledby="cuibex-title" className="cuibex-opening">
        <div data-pass="scene">
          <h1 id="cuibex-title" data-reveal>CUIBEX CRM</h1>
          <div className="cuibex-intro">
            <p className="text-sm text-ice" data-reveal>Client Project. {project.category}</p>
            <p className="lead mt-3" data-reveal>{project.before[0].text}</p>
          </div>
        </div>
      </section>

      <Line />

      <Scene scene="cuibex-built" side="right" labelledBy="cuibex-built-title">
        <h2 id="cuibex-built-title" className="heading" data-reveal data-float="title">Nothing leaves on its own.</h2>
        <div className="mt-6">
          <Statement label="What it became" strong>{project.solution}</Statement>
        </div>
        <div className="glass mt-16" data-reveal data-float="panel">
          <CuibexExhibit />
        </div>
        <Built project={project} />
      </Scene>
    </>
  );
}
