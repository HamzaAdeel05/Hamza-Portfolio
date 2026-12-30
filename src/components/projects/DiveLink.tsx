"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import gsap from "gsap";
import { choose, journey } from "@/lib/journey";
import { indexOfProject } from "@/lib/showcase";

type DiveLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { project: string };

/** Opens a project: the camera enters its light, and the page follows it down. */
export function DiveLink({ project, ...props }: DiveLinkProps) {
  const router = useRouter();
  const href = `/projects/${project}`;

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        choose(indexOfProject(project));
        if (journey.frame === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        event.preventDefault();
        if (journey.plunge > 0) return;
        journey.plunge = performance.now();
        // ScrollDirector.tsx undoes this when the page is next shown.
        gsap.to(`[data-track="${journey.track}"]`, { opacity: 0, duration: 0.38, ease: "power2.in" });
        window.setTimeout(() => router.push(href), 480);
      }}
    />
  );
}
