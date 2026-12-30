import { DepthLine } from "@/components/projects/DepthLine";

export default function ProjectsLayout({ children }: LayoutProps<"/projects">) {
  return (
    <>
      {children}
      <DepthLine />
    </>
  );
}
