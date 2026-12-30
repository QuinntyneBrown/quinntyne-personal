import React from "react";
import { ArrowLeft } from "lucide-react";
import {
  PageFrame,
  Link,
  Out,
  Props,
  projects,
  hub,
  More,
} from "./PublicPersonal";
export const args = { slug: "tutti" };
export const argTypes = {
  slug: { control: "select", options: ["tutti", "tutti-protocol", "gattsby"] },
};
export default function Project(props: Props & Partial<typeof args>) {
  const { go, slug } = { ...args, ...props };
  const project = projects.find((x) => x.slug === slug) || projects[0];
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <PageFrame active="project" go={go}>
      <section className="qb-intro">
        <div>
          <Link className="qb-note qb-kicker qb-reverse" to="source" go={go}>
            <ArrowLeft size={16} />
            Open source
          </Link>
          <h1>
            {project.name}
            <i>.</i>
          </h1>
        </div>
        <div>
          <p className="qb-lead">{project.purpose}</p>
          <Out url={hub + "/" + project.slug}>View on GitHub</Out>
        </div>
      </section>
      <section className="qb-band">
        <div className="qb-note">{project.tech}</div>
        <div className="qb-stack">
          <h2>{project.question}</h2>
          <p>{project.body}</p>
        </div>
      </section>
      <section className="qb-index">
        {project.steps.map(([title, desc], i) => (
          <article key={title} className="qb-project">
            <span className="qb-note">0{i + 1}</span>
            <h2>{title}</h2>
            <p>{desc}</p>
          </article>
        ))}
      </section>
      <section className="qb-band">
        <div className="qb-note">Next project</div>
        <div>
          <More to="project" go={go} slug={next.slug}>
            {next.name}
          </More>
        </div>
      </section>
    </PageFrame>
  );
}
