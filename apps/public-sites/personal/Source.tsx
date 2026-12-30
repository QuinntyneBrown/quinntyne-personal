import React from "react";
import { ArrowRight } from "lucide-react";
import { PageFrame, Out, Props, projects, hub } from "./PublicPersonal";
export const args = { heading: "Open source" };
export const argTypes = { heading: { control: "text" } };
export default function Source(props: Props & Partial<typeof args>) {
  const { go, heading } = { ...args, ...props };
  return (
    <PageFrame active="source" go={go}>
      <section className="qb-intro">
        <div>
          <div className="qb-note qb-kicker">Selected repositories</div>
          <h1>
            {heading}
            <i>.</i>
          </h1>
        </div>
        <div>
          <p className="qb-lead">
            I build tools to make my computers work together and to understand
            the devices around me.
          </p>
          <Out url={hub}>All projects on GitHub</Out>
        </div>
      </section>
      <section className="qb-index" aria-label="Projects">
        {projects.map(({ slug, name, tech, purpose }, i) => (
          <div key={slug}>
            <button
              type="button"
              className="qb-project"
              onClick={() => {
                go?.("project", slug);
                window.scrollTo({ top: 0 });
              }}
            >
              <span className="qb-note">0{i + 1}</span>
              <h2>{name}</h2>
              <p>{purpose}</p>
              <span className="qb-note">{tech}</span>
              <ArrowRight strokeWidth={1.4} size={28} />
            </button>
            <Out url={hub + "/" + slug}>{name} on GitHub</Out>
          </div>
        ))}
      </section>
    </PageFrame>
  );
}
