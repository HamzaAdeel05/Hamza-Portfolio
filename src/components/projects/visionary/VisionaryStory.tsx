import { Built, Statement } from "@/components/work/parts";
import { VoiceExhibit } from "@/components/work/VoiceExhibit";
import { Scene } from "@/components/site/Scene";
import { projects } from "@/lib/content";
import { Panels } from "./Panels";
import { StartUp } from "./StartUp";

const project = projects.visionary;

/** A presence in the dark: it gathers, it speaks, it turns to what you point at. */
export function VisionaryStory() {
  return (
    <>
      <section data-scene="visionary" aria-labelledby="visionary-title" className="visionary-opening">
        <div data-pass="scene">
          <h1 id="visionary-title" data-reveal>
            <span>ONEXA</span> Visionary
          </h1>
          <p className="lead mt-6 max-w-[27rem]" data-reveal>{project.solution}</p>
          <p className="mt-5 text-sm text-ice" data-reveal>Example Project. {project.category}</p>
        </div>
      </section>

      <Scene scene="visionary-voice" side="right" labelledBy="visionary-voice-title">
        <h2 id="visionary-voice-title" className="heading" data-reveal data-float="title">A conversation has a memory.</h2>
        <div className="mt-10">
          <Statement label={project.before[0].label}>{project.before[0].text}</Statement>
        </div>
        <div className="glass mt-[14svh]" data-reveal data-float="panel">
          <VoiceExhibit />
        </div>
      </Scene>

      <Panels />

      <Scene scene="visionary-built" side="left" labelledBy="visionary-built-title">
        <h2 id="visionary-built-title" className="heading" data-reveal data-float="title">Watch it wake up.</h2>
        <StartUp />
        <Built project={project} />
      </Scene>
    </>
  );
}
