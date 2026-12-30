"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

/** A link to a section of the home page, from any page. */
export function HomeLink({ hash, ...props }: Omit<ComponentProps<"a">, "href" | "ref"> & { hash: string }) {
  return usePathname() === "/" ? <a {...props} href={hash} /> : <Link {...props} href={`/${hash}`} />;
}
