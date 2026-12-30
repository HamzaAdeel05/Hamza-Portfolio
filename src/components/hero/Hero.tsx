import { site } from "@/lib/site";
import { Magnetic } from "@/components/site/Magnetic";

const linkStyle =
  "transition-colors duration-300 hover:text-white focus-visible:text-white";

/**
 * Editorial layer over the ocean. Plain server-rendered HTML; the entrance is
 * CSS only (see .reveal in globals.css). The centre stays empty for the 3D
 * identity: beside it on wide screens, below it on tall ones.
 */
export function Hero() {
  return (
    <section
      id="top"
      data-scene="hero"
      aria-label="Introduction"
      className="relative isolate flex min-h-svh flex-col overflow-clip px-6 pt-20 pb-6 wide:px-[4.5vw] wide:pt-20 wide:pb-8 wide:short:pt-14 wide:short:pb-4"
    >
      <div data-pass="hero" className="flex flex-1 flex-col justify-end pb-8 wide:justify-center wide:pb-0">
        <div className="relative max-w-md wide:ml-[7.5vw] wide:w-[27vw] wide:max-w-none wide:short:w-[31vw]">
          {/* On tall screens the text sits over the water: quiet it there. */}
          <div
            aria-hidden
            className="absolute -inset-x-6 -top-16 -bottom-40 -z-10 w-screen bg-linear-to-b from-transparent via-background/85 via-[5.5rem] to-background/60 wide:hidden"
          />
          <h1>
            <span
              className="reveal block text-[13px] font-medium tracking-[0.22em] text-ice uppercase"
              style={{ animationDelay: "2.1s" }}
            >
              {site.name}
            </span>{" "}
            <span
              className="reveal mt-3 block text-[clamp(1.85rem,2.9vw,3.9rem)] wide:mt-4 wide:short:mt-2 wide:short:text-2xl leading-[1.14] font-light tracking-[-0.025em] text-white"
              style={{ animationDelay: "2.25s" }}
            >
              {site.tagline}
            </span>
          </h1>
          <p
            className="reveal mt-5 text-[11px] wide:short:mt-3 leading-5 tracking-[0.14em] text-mist uppercase"
            style={{ animationDelay: "2.55s" }}
          >
            {site.roles.join(" · ")}
          </p>
          <p
            className="reveal mt-4 max-w-[24rem] text-sm leading-relaxed text-mist short:hidden"
            style={{ animationDelay: "2.7s" }}
          >
            {site.summary}
          </p>
          <div className="reveal mt-5 wide:mt-7 wide:short:mt-3" style={{ animationDelay: "3s" }}>
            <Magnetic>
              <a
                href="#work"
                className="group inline-flex items-center gap-4 py-2 text-sm text-white"
              >
                <span
                  aria-hidden
                  className="h-px w-10 bg-ice transition-[width] duration-500 ease-out group-hover:w-16 group-focus-visible:w-16"
                />
                Explore My Work
              </a>
            </Magnetic>
          </div>
        </div>
      </div>

      <div
        className="reveal flex items-center justify-between text-xs text-mist"
        style={{ animationDelay: "3.2s" }}
      >
        <a href="#about" className={`flex items-center gap-3 py-2 ${linkStyle}`}>
          <span aria-hidden className="scroll-line" />
          Scroll
        </a>
        <ul className="flex gap-6">
          {site.links.map(({ label, href }) => (
            <li key={label}>
              <a
                href={href}
                className={`inline-block py-2 ${linkStyle}`}
                {...(href.startsWith("https:") && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
