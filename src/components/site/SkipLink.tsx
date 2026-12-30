"use client";

import { usePathname } from "next/navigation";

export function SkipLink() {
  const page = usePathname();
  return (
    <a href={page === "/" ? "#about" : `#${page.split("/").at(-1)}-title`} className="skip-link">
      Skip to content
    </a>
  );
}
