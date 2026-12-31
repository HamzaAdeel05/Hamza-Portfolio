import { stories, type StoryId } from "@/lib/showcase";
import { DiveLink } from "./DiveLink";

/** The end of a project is the way into any other. */
export function Onward({ from }: { from: StoryId }) {
  const at = stories.findIndex(({ id }) => id === from);
  const previous = stories[(at + stories.length - 1) % stories.length];
  const next = stories[(at + 1) % stories.length];
  return (
    <footer className="onward">
      <p className="text-sm text-mist">Next, {next.kind === "Client Project" ? "a client project" : "an example project"}</p>
      <DiveLink project={next.id} className="onward-link">{next.name}</DiveLink>
      <p className="body mt-3 max-w-[28rem]">{next.summary}</p>
      <nav aria-label="All projects, numbered" className="onward-all">
        <ol>
          {stories.map(({ id, name }, i) => (
            <li key={id}>
              <DiveLink project={id} aria-current={id === from ? "page" : undefined} className="onward-one">
                <span className="onward-number">{i + 1}</span>
                {name}
              </DiveLink>
            </li>
          ))}
        </ol>
        <div className="onward-steps">
          <DiveLink project={previous.id} aria-label={`Previous project: ${previous.name}`} className="button">Previous</DiveLink>
          <DiveLink project={next.id} aria-label={`Next project: ${next.name}`} className="button button-strong">Next</DiveLink>
        </div>
      </nav>
    </footer>
  );
}
