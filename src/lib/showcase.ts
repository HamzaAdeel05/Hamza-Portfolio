import { projects } from "./content";

export type Entry = {
  id: string;
  name: string;
  kind: "Example Project" | "Client Project";
  /** What it is, in one sentence. */
  summary: string;
  /** Its own screen, where there is one. */
  preview?: { src: string; alt: string };
};

/**
 * Every project, in the order they lie in the water. The position of an entry
 * is also the number of its light: LANTERNS in ocean/formations.ts. A project
 * can be opened once it has a story in components/projects/stories.tsx.
 */
export const showcase: Entry[] = [
  {
    id: "visionary", name: "ONEXA Visionary", kind: "Example Project",
    summary: "A desktop assistant you talk to, with a face that listens.",
    preview: { src: "/projects/previews/visionary.webp", alt: "ONEXA Visionary starting up: a face drawn in points and lines of light" },
  },
  {
    id: "insight", name: "Insight", kind: "Example Project",
    summary: "ONEXA's CRM. It finds businesses, researches them and automates the outreach that follows.",
    preview: { src: "/projects/previews/insight.webp", alt: "Insight's campaign queue, sending sample emails" },
  },
  {
    id: "face-recognition", name: "Face Recognition", kind: "Example Project",
    summary: "Attendance taken by recognising who is in front of the camera.",
    preview: { src: "/projects/previews/face.webp", alt: "The camera view: two faces recognised and marked present" },
  },
  {
    id: "mediguide", name: "MediGuide AI", kind: "Example Project",
    summary: "Turns symptoms into clear preliminary information. It informs; it doesn't diagnose.",
    preview: { src: "/projects/previews/mediguide.webp", alt: "MediGuide AI's patient information form and medical disclaimer" },
  },
  {
    id: "finwise", name: "FinWise AI", kind: "Example Project",
    summary: "One month of income and spending, calculated exactly and explained in plain language.",
    preview: { src: "/projects/previews/finwise.webp", alt: "FinWise's form with a sample month of income and expenses" },
  },
  {
    id: "onegpt", name: "OneGPT", kind: "Example Project",
    summary: "A chat that can also act. Ask for a dark page or a to-do, and it does it.",
    preview: { src: "/projects/previews/onegpt.webp", alt: "OneGPT in its dark theme, which was switched on by asking for it" },
  },
  {
    id: "netflix", name: "Netflix Clone", kind: "Example Project",
    summary: "Accounts, film data and a Stripe checkout behind a familiar screen.",
    preview: { src: "/projects/previews/netflix.webp", alt: "The clone's film grid, filled from an external film API" },
  },
  {
    id: "blogs", name: "Blogging Platforms", kind: "Example Project",
    summary: "Two sites for writing: one about how reading looks, one about how posts are stored.",
    preview: { src: "/projects/previews/blogs.webp", alt: "The publishing site's front page, with three posts" },
  },
  {
    id: "alaya", name: "Alaya Eye Care", kind: "Client Project",
    summary: "Eye examinations written once, then printed or downloaded as a finished report.",
    preview: { src: "/projects/previews/alaya.webp", alt: "Alaya Eye Care's examination report form" },
  },
  {
    id: "cuibex", name: "CUIBEX CRM", kind: "Client Project",
    summary: "Lead discovery, website research and careful email automation in one system.",
    preview: { src: "/projects/previews/cuibex.webp", alt: "CUIBEX CRM's lead search, with sample companies" },
  },
  {
    id: "momentum", name: "Momentum International", kind: "Client Project",
    summary: "Reads completed paper survey forms into records that people check, correct and export.",
    preview: { src: "/projects/previews/momentum.webp", alt: "Momentum's review screen, with sample values read from a form" },
  },
  {
    id: "maple54", name: "Maple 54", kind: "Client Project",
    summary: "A front page for a digital services company, with dozens of services one click apart.",
    preview: { src: "/projects/previews/maple54.webp", alt: "The top of the Maple 54 front page" },
  },
];

export type StoryId = keyof typeof projects;
export const isStory = (id: string): id is StoryId => Object.hasOwn(projects, id);
/** The projects that can be opened, in order. */
export const stories = showcase.filter(({ id }) => isStory(id));
export const indexOfProject = (id: string) => showcase.findIndex((entry) => entry.id === id);
