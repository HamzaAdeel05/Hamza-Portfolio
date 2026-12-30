import { HAMark } from "@/components/hero/HAMark";
import { Scene } from "@/components/site/Scene";
import { site } from "@/lib/site";
import { ContactForm } from "./ContactForm";

export function Contact() {
  return (
    <Scene scene="contact" side="full" labelledBy="contact-title" className="scene-contact">
      {/* The link lands on the invitation, not on the open water before it. */}
      <div id="contact" className="contact-grid">
        <div>
          <h2 id="contact-title" className="display" data-reveal>
            Let&apos;s Build Something Meaningful.
          </h2>
          <p className="lead mt-7 max-w-[26rem]" data-reveal>
            Tell me what you want to build, or what is taking too long today. A rough description is enough to start.
          </p>
          <a href={`mailto:${site.email}`} className="nav-link mt-7 py-2 text-white" data-reveal>
            {site.email}
          </a>
        </div>
        <div data-reveal>
          <ContactForm />
        </div>
      </div>
    </Scene>
  );
}

export function Footer() {
  return (
    <footer className="relative flex flex-wrap items-center justify-between gap-x-10 gap-y-4 px-6 pb-8 text-xs text-mist wide:px-[4.5vw]">
      <a href="#top" className="flex items-center gap-4 py-2" aria-label={`${site.name}, back to top`}>
        <HAMark className="h-6 w-auto" />
        {site.name}
      </a>
      <ul className="flex gap-6">
        {site.links.map(({ label, href }) => (
          <li key={label}>
            <a
              href={href}
              className="nav-link py-2 hover:text-white"
              {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
