import { Scene } from "@/components/site/Scene";
import { FinwiseExhibit } from "@/components/work/FinwiseExhibit";
import { Built, Statement } from "@/components/work/parts";
import { projects } from "@/lib/content";
import { Screen } from "../Screen";
import { MonthlySum } from "./MonthlySum";

const project = projects.finwise;

/** A month of money, worked out in the open before any AI sees it. */
export function FinwiseStory() {
  return (
    <>
      <section data-scene="finwise" aria-labelledby="finwise-title" className="finwise-opening">
        <div data-pass="scene">
          <p className="text-sm text-ice" data-reveal>Example Project. {project.category}</p>
          <h1 id="finwise-title" data-reveal>FinWise AI</h1>
          <p className="lead" data-reveal>{project.before[0].text}</p>
        </div>
      </section>

      <MonthlySum />

      <Scene scene="finwise-built" side="right" labelledBy="finwise-built-title">
        <h2 id="finwise-built-title" className="heading" data-reveal data-float="title">Then the AI may speak.</h2>
        <div className="mt-6">
          <Statement label="What it does" strong>{project.solution}</Statement>
        </div>
        <figure className="mt-12" data-reveal>
          <div className="mb-3 hidden wide:block">
            <Screen wide={{ src: "/projects/finwise/form.webp", width: 1300, height: 870 }} alt="The FinWise form, filled in with a sample month" sizes="44vw" />
          </div>
          <Screen
            wide={{ src: "/projects/finwise/overview.webp", width: 1300, height: 332 }}
            narrow={{ src: "/projects/finwise/overview-narrow.webp", width: 900, height: 1140 }}
            alt="The financial overview: income 5,200, expenses 3,400, 1,800 remaining and a preliminary score of 85 out of 100"
            sizes="44vw"
          />
          <figcaption className="mt-3 text-sm text-mist">The app itself, with the same sample month. Everything here is worked out before the model is called.</figcaption>
        </figure>
        <div className="glass mt-20" data-reveal data-float="panel">
          <h3 className="mb-10 text-lg text-white">Try another month.</h3>
          <FinwiseExhibit />
        </div>
        <Built project={project} />
      </Scene>
    </>
  );
}
