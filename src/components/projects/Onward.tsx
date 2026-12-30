import { stories, type StoryId } from "@/lib/showcase";
import { DiveLink } from "./DiveLink";

/** The end of a project is the way into another. */
export function Onward({ from }: { from: StoryId }) {
  const at = stories.findIndex(({ id }) => id === from);
  const next = stories[(at + 1) % stories.length];
  return (
    <footer className="onward">
      <p className="text-sm text-mist">Next, {next.kind === "Client Project" ? "a client project" : "an example project"}</p>
      <DiveLink project={next.id} className="onward-link">{next.name}</DiveLink>
      <p className="body mt-3 max-w-[28rem]">{next.summary}</p>
    </footer>
  );
}
