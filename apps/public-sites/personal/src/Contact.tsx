import React, { useState } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";
import { PageFrame, Props, email, More } from "./PublicPersonal";
export const args = { address: "hello@quinton.com", topic: "general" };
export const argTypes = {
  address: { control: "text" },
  topic: {
    control: "select",
    options: ["general", "consulting", "photography"],
  },
};
export default function Contact(props: Props & Partial<typeof args>) {
  const { go, address, topic } = { ...args, ...props };
  const [result, copied] = useState("Copy");
  const timer = React.useRef<number>();
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const to = address || email;
  const subject =
    topic === "consulting"
      ? "Software consulting"
      : topic === "photography"
        ? "Photography"
        : "Hello, Quinntyne";
  async function copy() {
    try {
      await navigator.clipboard.writeText(to);
      copied("Copied");
    } catch {
      const range = document.createRange();
      const target = document.getElementById("qb-email");
      if (target) {
        range.selectNodeContents(target);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
      copied("Selected");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => copied("Copy"), 2500);
  }
  return (
    <PageFrame active="contact" go={go}>
      <section className="qb-contact">
        <div className="qb-note qb-kicker">Get in touch</div>
        <h1>
          Say <em>hello</em>
          <i>.</i>
        </h1>
        <p className="qb-lead">
          {topic === "consulting"
            ? "Tell me about your team, the software you’re working on and where you could use a hand."
            : topic === "photography"
              ? "Tell me what you’d like to photograph, where and when."
              : "Have a project in mind, a question about my code or a photograph you’d like to make? Send me an email."}
        </p>
        <div className="qb-contact-actions">
          <a
            className="qb-link"
            href={"mailto:" + to + "?subject=" + encodeURIComponent(subject)}
          >
            <span id="qb-email">{to}</span>
            <ArrowUpRight size={22} />
          </a>
          <button type="button" onClick={copy} aria-live="polite">
            {result === "Copied" ? <Check size={16} /> : <Copy size={16} />}
            {result}
          </button>
        </div>
        <nav aria-label="Other topics">
          {["Hello, Quinntyne", "Software consulting", "Photography"]
            .filter((t) => t !== subject)
            .map((t) => (
              <a
                className="qb-link"
                key={t}
                href={"mailto:" + to + "?subject=" + encodeURIComponent(t)}
              >
                {t}
              </a>
            ))}
        </nav>
      </section>
      <section className="qb-band">
        <div className="qb-note">Before you write</div>
        <div>
          <More to={topic === "consulting" ? "source" : "consulting"} go={go}>
            {topic === "consulting"
              ? "Explore open source projects"
              : "See how I work with teams"}
          </More>
        </div>
      </section>
    </PageFrame>
  );
}
