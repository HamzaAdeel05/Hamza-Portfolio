import { ArrowUpRight } from "lucide-react";

/** Links that leave the site, opened in a new tab. */
export function ExternalLinks({ links, about }: { links: { label: string; href: string }[]; about: string }) {
  if (links.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-7 gap-y-1 text-sm">
      {links.map(({ label, href }) => (
        <li key={href}>
          <a href={href} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 py-2 text-white">
            <span className="nav-link group-hover:bg-size-[100%_1px]">{label}</span>
            <span className="sr-only">for {about} (opens in a new tab)</span>
            <ArrowUpRight aria-hidden className="size-3.5 text-ice transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
