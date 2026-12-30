import { About } from "@/components/about/About";
import { Contact, Footer } from "@/components/contact/Contact";
import { Education, Experience } from "@/components/experience/Experience";
import { Hero } from "@/components/hero/Hero";
import { Buoyancy } from "@/components/journey/Buoyancy";
import { ScrollDirector } from "@/components/journey/ScrollDirector";
import { Services } from "@/components/services/Services";
import { Passage } from "@/components/site/Passage";
import { Work } from "@/components/work/Work";

export default function Home() {
  return (
    <div data-track="home">
      <main className="relative overflow-x-clip">
        <Hero />
        <Passage scene="dive" />
        <About />
        <Services />
        <Work />
        <Experience />
        <Education />
        <Passage scene="rise" />
        <Contact />
      </main>
      <Footer />
      <ScrollDirector track="home" />
      <Buoyancy track="home" />
    </div>
  );
}
