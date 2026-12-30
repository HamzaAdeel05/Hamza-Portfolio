import { Scene } from "@/components/site/Scene";
import { Before, Built, Statement } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { Blink } from "./Blink";
import { Recording } from "./Recording";

const project = projects["face-recognition"];

/** Told in blinks: each time the eye closes, the software knows a little more. */
export function FaceStory() {
  return (
    <>
      <section data-scene="face-recognition" aria-labelledby="face-title" className="face-opening">
        <div data-pass="scene">
          <h1 id="face-title" data-reveal><span>Face</span> <span>Recognition</span></h1>
          <div className="face-intro">
            <p className="text-sm text-ice" data-reveal>Example Project. {project.category}</p>
            <Before project={project} />
          </div>
        </div>
      </section>

      <Blink />

      <Scene scene="face-recognition-built" side="left" labelledBy="face-built-title">
        <h2 id="face-built-title" className="heading" data-reveal data-float="title">Seven seconds, start to finish.</h2>
        <Recording />
        <div className="mt-20">
          <Statement label="What it does" strong>{project.solution}</Statement>
        </div>
        <Built project={project} />
      </Scene>
    </>
  );
}
