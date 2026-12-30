import React from "react";
import { ArrowRight } from "lucide-react";
import { PageFrame, Portrait, More, Props, Page } from "./PublicPersonal";
import portraitSource from "../assets/images/avatar-data.json";

export const args = {
  portrait: portraitSource,
  location: "Toronto, Canada",
};
export const argTypes = {
  portrait: { control: "text" },
  location: { control: "text" },
};
const links: [Page, string, string][] = [
  ["source", "Open source", "Projects on GitHub"],
  ["consulting", "Consulting", ".NET and Angular"],
  ["photo", "Photography", "Selected photographs"],
];
export default function Home(props: Props & Partial<typeof args>) {
  const { go, portrait, location } = { ...args, ...props };
  return (
    <PageFrame active="home" go={go}>
      <section className="qb-hero">
        <div>
          <div className="qb-note qb-kicker">{location}</div>
          <h1>
            Quinntyne
            <br />
            <em>Brown</em>
            <i>.</i>
          </h1>
          <p>
            I’m a father, software consultant and photographer. I build open
            source tools with .NET and Angular.
          </p>
          <More to="about" go={go}>
            More about me
          </More>
        </div>
        <figure>
          <Portrait src={portrait} className="qb-portrait" />
          <figcaption className="qb-note">
            <span>01 / Portrait</span>
            <span>Q. Brown</span>
          </figcaption>
        </figure>
      </section>
      <section className="qb-band">
        <div className="qb-note">Explore my work</div>
        <div className="qb-rows">
          {links.map(([page, title, note]) => (
            <button
              key={page}
              type="button"
              onClick={() => {
                go?.(page);
                window.scrollTo({ top: 0 });
              }}
            >
              <h3>{title}</h3>
              <small>{note}</small>
              <ArrowRight size={30} strokeWidth={1.4} />
            </button>
          ))}
        </div>
      </section>
    </PageFrame>
  );
}
