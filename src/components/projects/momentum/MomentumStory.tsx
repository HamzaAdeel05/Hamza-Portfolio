import Image from "next/image";
import { Scene } from "@/components/site/Scene";
import { MomentumExhibit } from "@/components/work/MomentumExhibit";
import { Built, Statement } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { Controls } from "./Controls";
import { LiftedForm } from "./LiftedForm";

const project = projects.momentum;

/** Paper, the moment its answers come away from it, and the table they become. */
export function MomentumStory() {
  return (
    <>
      <section data-scene="momentum" aria-labelledby="momentum-title" className="momentum-opening">
        <div data-pass="scene">
          <p className="text-sm text-ice" data-reveal>Client Project. {project.category}</p>
          <h1 id="momentum-title" data-reveal>Momentum International</h1>
          <p className="lead" data-reveal>{project.before[0].text}</p>
        </div>
      </section>

      <LiftedForm />

      <Scene scene="momentum-records" side="left" labelledBy="momentum-records-title">
        <h2 id="momentum-records-title" className="heading" data-reveal data-float="title">Fill in the paper once.</h2>
        <div className="mt-6 mb-12">
          <Statement label="What changed" strong>{project.solution}</Statement>
        </div>
        <div data-reveal>
          <MomentumExhibit />
        </div>
      </Scene>

      <section data-scene="momentum-built" aria-labelledby="momentum-built-title" className="momentum-built">
        <h2 id="momentum-built-title" className="heading" data-reveal>People keep the final say.</h2>
        <Controls />
        <figure className="mt-[16svh]" data-reveal>
          <div className="export-sheet" tabIndex={0} role="region" aria-label="Exported workbook, scrolls sideways">
            <Image src="/projects/momentum/export.webp" alt="The exported Excel sheet: one row for each sample property, with business, premises and connection columns" width={3618} height={472} sizes="2400px" />
          </div>
          <figcaption className="mt-3 text-sm text-mist">The Excel export, in the layout the company already reports in. Sample records.</figcaption>
        </figure>
        <div className="ml-auto max-w-[36rem]">
          <Built project={project} />
        </div>
      </section>
    </>
  );
}
