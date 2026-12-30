import { FocusItem } from "@/components/site/FocusItem";
import { Scene } from "@/components/site/Scene";
import { about } from "@/lib/content";

export function About() {
  return (
    <Scene scene="about" id="about" labelledBy="about-title">
      <h2 id="about-title" className="display" data-reveal data-float="title">
        {about.heading}
      </h2>
      <p className="lead mt-10" data-reveal>
        {about.lead}
      </p>
      <div className="mt-9 max-w-[34rem] space-y-5">
        {about.paragraphs.map((paragraph) => (
          <p key={paragraph} data-reveal className="body">
            {paragraph}
          </p>
        ))}
      </div>
      <h3 className="heading mt-24 wide:mt-32" data-reveal>
        {about.principlesTitle}
      </h3>
      <ul className="mt-8">
        {about.principles.map(({ title, detail }, i) => (
          <FocusItem key={title} group={i * 2} className="fact-row">
            <div data-reveal>
              <h4 className="text-lg text-white">{title}</h4>
              <p className="body mt-1">{detail}</p>
            </div>
          </FocusItem>
        ))}
      </ul>
    </Scene>
  );
}
