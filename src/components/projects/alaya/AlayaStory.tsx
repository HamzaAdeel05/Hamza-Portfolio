import Image from "next/image";
import { Scene } from "@/components/site/Scene";
import { Before, Built, Statement } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { Lens } from "./Lens";

const project = projects.alaya;

/** Out of focus, then sharp, then on paper. */
export function AlayaStory() {
  return (
    <>
      <section data-scene="alaya" aria-labelledby="alaya-title" className="alaya-opening">
        <div data-pass="scene">
          <h1 id="alaya-title" data-reveal><span>Alaya</span> <span>Eye Care</span></h1>
          <div className="alaya-intro">
            <p className="text-sm text-ice" data-reveal>Client Project. {project.category}</p>
            <Before project={project} />
          </div>
        </div>
      </section>

      <Lens />

      <Scene scene="alaya-built" side="right" labelledBy="alaya-built-title">
        <h2 id="alaya-built-title" className="heading" data-reveal data-float="title">It ends on paper.</h2>
        <div className="mt-6">
          <Statement label="What it became" strong>{project.solution}</Statement>
        </div>
        <div className="alaya-papers" data-reveal>
          <figure>
            <Image src="/projects/alaya/print.webp" alt="An empty report in the print layout, with the examination table and headings for complaint, diagnosis, plan and medication" width={1240} height={930} sizes="(min-aspect-ratio: 11/10) 32vw, 80vw" />
            <figcaption>Printed</figcaption>
          </figure>
          <figure>
            <Image src="/projects/alaya/word.webp" alt="The same empty report as a Word document" width={1240} height={930} sizes="(min-aspect-ratio: 11/10) 32vw, 80vw" />
            <figcaption>Downloaded as Word</figcaption>
          </figure>
        </div>
        <Built project={project} />
      </Scene>
    </>
  );
}
