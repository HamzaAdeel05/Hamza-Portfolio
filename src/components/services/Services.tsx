import type { ReactNode } from "react";
import { Details } from "@/components/site/Details";
import { Scene } from "@/components/site/Scene";
import { services, type Service } from "@/lib/content";
import { ResponsiveDemo } from "./ResponsiveDemo";
import { RetrievalDemo } from "./RetrievalDemo";
import { StackDemo } from "./StackDemo";
import { WorkflowDemo } from "./WorkflowDemo";

function ServiceScene({ service, id, side, children }: {
  service: Service;
  id?: string;
  side: "left" | "right";
  children: ReactNode;
}) {
  return (
    <Scene scene={service.scene} id={id} side={side} labelledBy={`${service.scene}-title`}>
      <h3 id={`${service.scene}-title`} className="display" data-reveal data-float="title">
        {service.title}
      </h3>
      <p className="lead mt-7" data-reveal>
        {service.description}
      </p>
      <p className="body mt-6 max-w-[34rem]" data-reveal>
        {service.problem}
      </p>
      <div className="glass mt-14" data-reveal data-float="panel">
        {children}
      </div>
      <div className="mt-14 max-w-[34rem]">
        <Details title="How I approach it">
          {service.approach.map((text) => <p key={text} className="body">{text}</p>)}
        </Details>
        <p className="border-t border-white/12 pt-5 text-sm leading-relaxed text-mist" data-reveal>
          {service.capabilities.join(", ")}.
        </p>
      </div>
    </Scene>
  );
}

export function Services() {
  return (
    <div id="services">
      <h2 className="sr-only">Services: what I engineer</h2>
      <ServiceScene service={services.web} side="left">
        <ResponsiveDemo />
      </ServiceScene>
      <ServiceScene service={services.ai} side="right">
        <RetrievalDemo />
      </ServiceScene>
      <ServiceScene service={services.automation} side="left">
        <WorkflowDemo />
      </ServiceScene>
      <ServiceScene service={services.software} side="right">
        <StackDemo />
      </ServiceScene>
    </div>
  );
}
