import { Scene } from "@/components/site/Scene";
import { MediguideExhibit } from "@/components/work/MediguideExhibit";
import { Before, Built } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { Levels } from "./Levels";
import { Results } from "./Results";

const project = projects.mediguide;

/** Quiet, then as serious as it needs to be, then quiet again. */
export function MediguideStory() {
  return (
    <>
      <section data-scene="mediguide" aria-labelledby="mediguide-title" className="mediguide-opening">
        <div data-pass="scene">
          <h1 id="mediguide-title" data-reveal>MediGuide AI</h1>
          <div className="mediguide-intro" data-reveal>
            <p className="lead">{project.solution}</p>
            <p className="mt-4 text-sm text-ice">Example Project. {project.category}</p>
          </div>
        </div>
      </section>

      <Levels />

      <Scene scene="mediguide-built" side="left" labelledBy="mediguide-built-title">
        <h2 id="mediguide-built-title" className="heading" data-reveal data-float="title">One answer, in four parts.</h2>
        <Results />
        <div className="mt-20 space-y-10"><Before project={project} /></div>
        <div className="glass mt-16" data-reveal data-float="panel">
          <MediguideExhibit />
        </div>
        <Built project={project} />
      </Scene>
    </>
  );
}
