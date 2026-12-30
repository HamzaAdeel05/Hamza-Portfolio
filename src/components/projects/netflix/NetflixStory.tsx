import { Scene } from "@/components/site/Scene";
import { Built } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { Screening } from "./Screening";

const project = projects.netflix;

/** The house goes dark, the film runs, and the credits say how it was done. */
export function NetflixStory() {
  return (
    <>
      <section data-scene="netflix" aria-labelledby="netflix-title" className="netflix-opening">
        <div data-pass="scene">
          <h1 id="netflix-title" data-reveal>Netflix<br />Clone</h1>
          <p className="lead mt-7 max-w-[29rem]" data-reveal>{project.solution}</p>
          <p className="mt-5 text-sm text-ice" data-reveal>Example Project. {project.category}</p>
        </div>
      </section>

      <Screening />

      <Scene scene="netflix-built" side="left" labelledBy="netflix-built-title">
        <h2 id="netflix-built-title" className="heading" data-reveal data-float="title">Behind the screen.</h2>
        <Built project={project} />
        <p className="mt-8 max-w-[34rem] text-sm text-mist" data-reveal>
          A learning project, not connected to Netflix. The name, logo and film artwork belong to their owners.
        </p>
      </Scene>
    </>
  );
}
