import { Overview } from "@/components/projects/Overview";
import { Passage } from "@/components/site/Passage";

/** Over the edge, and down to the lights: one for each project. */
export function Work() {
  return (
    <>
      <Passage scene="brink" />
      <section id="work" data-scene="work" aria-labelledby="work-title" className="overview">
        <h2 id="work-title" className="sr-only">Projects</h2>
        <Overview />
      </section>
    </>
  );
}
