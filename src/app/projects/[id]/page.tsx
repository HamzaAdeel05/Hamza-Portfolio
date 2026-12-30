import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Buoyancy } from "@/components/journey/Buoyancy";
import { ScrollDirector } from "@/components/journey/ScrollDirector";
import { Onward } from "@/components/projects/Onward";
import { storyOf } from "@/components/projects/stories";
import { projects } from "@/lib/content";
import { isStory, stories } from "@/lib/showcase";

export const generateStaticParams = async () => stories.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: PageProps<"/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!isStory(id)) return {};
  const { title, solution } = projects[id];
  return { title, description: solution };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  if (!isStory(id)) notFound();
  const Story = storyOf[id];

  return (
    <div data-track={id} className="project">
      <main className="relative overflow-x-clip">
        <Story />
      </main>
      <Onward from={id} />
      <ScrollDirector track={id} />
      <Buoyancy track={id} />
    </div>
  );
}
