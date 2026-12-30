import { Screen } from "../Screen";
import { Built, Statement } from "@/components/work/parts";
import { Scene } from "@/components/site/Scene";
import { projects } from "@/lib/content";
import { Outreach } from "./Outreach";
import { Research } from "./Research";

const project = projects.insight;

/** Scattered businesses, one current, and a line of emails leaving in order. */
export function InsightStory() {
  return (
    <>
      <section data-scene="insight" aria-labelledby="insight-title" className="insight-opening">
        <div data-pass="scene" className="contents">
          <div>
            <h1 id="insight-title" data-reveal>Insight</h1>
            <p className="mt-3 text-sm text-ice" data-reveal>Example Project. ONEXA&rsquo;s own CRM</p>
          </div>
          <p className="insight-line" data-reveal>
            Somewhere out there are the businesses you could help. {project.solution}
          </p>
        </div>
      </section>

      <Research />

      <Scene scene="insight-outreach" side="left" labelledBy="insight-outreach-title">
        <h2 id="insight-outreach-title" className="heading" data-reveal data-float="title">One at a time, and only when you say so.</h2>
        <p className="lead mt-6" data-reveal>
          Insight writes the first draft from what it learned about each business. A person reads it. Then the queue takes over.
        </p>
        <div className="mt-14" data-reveal data-float="panel">
          <Outreach />
        </div>
      </Scene>

      <section data-scene="insight-built" aria-labelledby="insight-built-title" className="insight-built">
        <div className="insight-screens">
          <h2 id="insight-built-title" className="heading" data-reveal>Where the email comes from, and where it goes.</h2>
          <figure data-reveal>
            <Screen wide={{ src: "/projects/insight/email.webp", width: 1600, height: 1000 }} narrow={{ src: "/projects/insight/email-narrow.webp", width: 840, height: 1050 }} alt="Reviewing a sample email in Insight: the recipient's record on the left, the editable draft on the right" />
            <figcaption>The review window. The quote is taken from the business&rsquo;s own website, and every word can be changed.</figcaption>
          </figure>
          <figure data-reveal>
            <Screen wide={{ src: "/projects/insight/queue.webp", width: 1600, height: 1000 }} narrow={{ src: "/projects/insight/queue-narrow.webp", width: 840, height: 1050 }} alt="Insight's campaign queue: a sample campaign with two of five emails accepted" />
            <figcaption>The campaign queue, which can be paused or cancelled at any moment. Both screens show invented businesses.</figcaption>
          </figure>
        </div>
        <div className="insight-facts">
          <Statement label={project.before[0].label}>{project.before[0].text}</Statement>
          <Built project={project} />
        </div>
      </section>
    </>
  );
}
