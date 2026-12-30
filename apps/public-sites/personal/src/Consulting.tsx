import React from "react";
import { PageFrame, More, Props } from "./PublicPersonal";
export const args = { heading: "Consulting" };
export const argTypes = { heading: { control: "text" } };
const offerings = [
  [
    "Architecture",
    "I trace a feature from the browser to the database and back. We look at the decisions that slow your team down and work out which ones to change.",
  ],
  [
    ".NET services",
    "I design and build APIs, background workers and integrations. I make failures visible and test the paths that need to recover.",
  ],
  [
    "Angular apps",
    "I turn your team’s day-to-day workflows into screens and reusable components, with keyboard access and automated tests built in.",
  ],
  [
    "Modernization",
    "We pick a useful part of your existing application, capture its current behaviour in tests and replace it in small releases.",
  ],
];
export default function Consulting(props: Props & Partial<typeof args>) {
  const { go, heading } = { ...args, ...props };
  return (
    <PageFrame active="consulting" go={go}>
      <section className="qb-intro">
        <div>
          <div className="qb-note qb-kicker">Software development</div>
          <h1>
            {heading}
            <i>.</i>
          </h1>
        </div>
        <div>
          <p className="qb-lead">
            I help teams design, build and maintain software with .NET and
            Angular.
          </p>
          <More to="contact" go={go} slug="consulting">
            Tell me about your project
          </More>
        </div>
      </section>
      <section className="qb-index">
        {offerings.map(([name, detail], i) => (
          <article className="qb-project" key={name}>
            <span className="qb-note">0{i + 1}</span>
            <h2>{name}</h2>
            <p>{detail}</p>
          </article>
        ))}
      </section>
      <section className="qb-band">
        <div className="qb-note">Working together</div>
        <div className="qb-stack">
          <h2>Where do we start?</h2>
          <p>
            Show me one part of the software that’s getting in your way. I’ll
            ask how it works today, what needs to change and what a good result
            looks like for your team.
          </p>
          <More to="source" go={go}>
            Explore my open source work
          </More>
        </div>
      </section>
    </PageFrame>
  );
}
