import React, { useState, useRef } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import {
  PageFrame,
  Portrait,
  More,
  Out,
  Props,
  img,
  photos,
  portfolio,
} from "./PublicPersonal";
export const args = { portfolioUrl: "../portfolio/index.html" };
export const argTypes = { portfolioUrl: { control: "text" } };
export default function Photography(props: Props & Partial<typeof args>) {
  const { go, portfolioUrl } = { ...args, ...props };
  const [active, select] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const images = photos.slice(0, 3);
  const descriptions = [
    "A man in a dark jacket against a blue studio backdrop",
    "Toronto skyline and the CN Tower in the evening light",
    "A woman in a white shirt against a red backdrop",
  ];
  const shift = (d: number) =>
    select((i) => (i + d + images.length) % images.length);
  return (
    <PageFrame active="photo" go={go}>
      <section className="qb-intro">
        <div>
          <div className="qb-note qb-kicker">Selected work</div>
          <h1>
            Photography<i>.</i>
          </h1>
        </div>
        <div>
          <p className="qb-lead">
            I look for a quiet expression, a familiar skyline and the change in
            light just before the sun goes down.
          </p>
          <Out url={portfolioUrl || portfolio}>Visit my photography site</Out>
        </div>
      </section>
      <section className="qb-stills" aria-label="Selected photographs">
        {images.map(([id, title], i) => (
          <figure key={id}>
            <button
              type="button"
              aria-label={"Enlarge " + title}
              onClick={() => {
                select(i);
                viewer.current?.showModal();
              }}
            >
              <Portrait src={img(id)} alt={descriptions[i]} />
            </button>
            <figcaption className="qb-note">
              <span>0{i + 1}</span>
              <span>{title}</span>
            </figcaption>
          </figure>
        ))}
      </section>
      <section className="qb-band">
        <div className="qb-note">Inquiries</div>
        <div>
          <More go={go} to="contact" slug="photography">
            Ask about a session
          </More>
        </div>
      </section>
      <dialog
        ref={viewer}
        className="qb-modal"
        aria-label="Photograph viewer"
        onKeyDown={(e) => {
          if(e.key==='Tab'){
            const buttons=e.currentTarget.querySelectorAll('button')
            const from=e.shiftKey?buttons[0]:buttons[buttons.length-1]
            if(document.activeElement===from){e.preventDefault();buttons[e.shiftKey?buttons.length-1:0].focus()}
          }
          if (e.key === "ArrowRight") shift(1);
          if (e.key === "ArrowLeft") shift(-1);
        }}
      >
        <div>
          <span className="qb-note">0{active + 1} / 03</span>
          <button aria-label="Close" onClick={() => viewer.current?.close()}>
            <X />
          </button>
        </div>
        <img src={img(images[active][0], 1600)} alt={descriptions[active]} />
        <div>
          <button aria-label="Previous photograph" onClick={() => shift(-1)}>
            <ArrowLeft />
          </button>
          <span className="qb-note">{images[active][1]}</span>
          <button aria-label="Next photograph" onClick={() => shift(1)}>
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </PageFrame>
  );
}
