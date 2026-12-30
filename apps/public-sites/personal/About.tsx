import React from "react";
import { PageFrame, Portrait, More, Props, img } from "./PublicPersonal";
export const args = { location: "Toronto, Canada" };
export const argTypes = { location: { control: "text" } };
export default function About(props: Props & Partial<typeof args>) {
  const { go, location } = { ...args, ...props };
  return (
    <PageFrame active="about" go={go}>
      <section className="qb-essay">
        <figure>
          <Portrait
            src={img("1517935706615-2717063c2225")}
            alt="Aerial view of the CN Tower and downtown Toronto at sunset"
          />
          <figcaption className="qb-note">
            <span>02 / Home</span>
            <span>{location}</span>
          </figcaption>
        </figure>
        <div>
          <div className="qb-note qb-kicker">About me</div>
          <h1>
            Hi, I’m <em>Quinntyne</em>
            <i>.</i>
          </h1>
          <p>
            I’m a father, a software consultant and a photographer in Toronto.
            Here’s a little of what connects those parts of my life.
          </p>
          <p>
            Being a dad changes what I notice with a camera. Years from now, I
            think it’ll be the small things I’ll want to remember. An expression
            at the dinner table. The way someone laughs before they’re ready for
            the picture.
          </p>
          <p>
            I pay attention to small things in software, too. I like sitting
            beside someone and watching them use the thing we built. Where do
            they hesitate? What do they keep doing by hand? That’s often where I
            start my next project.
          </p>
          <More to="photo" go={go}>
            See selected photographs
          </More>
        </div>
      </section>
    </PageFrame>
  );
}
