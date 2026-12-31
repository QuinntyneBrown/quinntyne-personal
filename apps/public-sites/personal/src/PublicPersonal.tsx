import React, { useState } from "react";
import { ArrowRight, ArrowUpRight, Menu, X, ArrowUp } from "lucide-react";
import { Mark } from "./Brand";

export type Page =
  "home" | "about" | "source" | "project" | "consulting" | "photo" | "contact";
export type Go = (page: Page, slug?: string) => void;
export type Props = { go?: Go };
export const hub = "https://github.com/QuinntyneBrown";
export const portfolio = "https://photography.quinntyne.local/index.html";
export const email = "hello@quinton.com";
export const avatar = "./images/avatar-400.webp";
export const photos = [
  ["1500648767791-00dcc994a43e", "Portrait study"],
  ["1517935706615-2717063c2225", "Toronto"],
  ["1531123897727-8f129e1688ce", "In the studio"],
  ["1492691527719-9d1e07e534b4", "Behind the lens"],
];
export function img(id: string, width = 950) {
  return "./images/" + id + (width <= 950 ? "-960" : "-2000") + ".webp";
}
export function Portrait({
  src = avatar,
  alt = "Public GitHub profile photograph",
  className = "",
}: {
  src?: string;
  alt?: string;
  className?: string;
}) {
  const [missing, setMissing] = useState(false);
  return (
    <div className={"qb-frame " + className}>
      {missing ? (
        <span aria-label="Quinntyne Brown monogram" role="img">
          QB
        </span>
      ) : (
        <img src={src} alt={alt} onError={() => setMissing(true)} />
      )}
    </div>
  );
}
export function Link({
  to,
  go,
  children,
  className = "",
  slug,
}: {
  to: Page;
  go?: Go;
  children: React.ReactNode;
  className?: string;
  slug?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        go?.(to, slug);
        window.scrollTo({ top: 0 });
      }}
    >
      {children}
    </button>
  );
}
export function More({
  to,
  go,
  children,
  slug,
}: {
  to: Page;
  go?: Go;
  children: React.ReactNode;
  slug?: string;
}) {
  return (
    <Link className="qb-link" {...{ go, to, slug }}>
      {children}
      <ArrowRight size={17} />
    </Link>
  );
}
export function Out({
  url,
  children,
}: {
  url: string;
  children: React.ReactNode;
}) {
  return (
    <a className="qb-link" href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={17} />
    </a>
  );
}
const nav: [Page, string][] = [
  ["about", "About"],
  ["source", "Open source"],
  ["consulting", "Consulting"],
  ["photo", "Photography"],
  ["contact", "Contact"],
];
export function PageFrame({
  active,
  children,
  go,
}: Props & { active: Page; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const goTo: Go = (page, slug) => {
    setOpen(false);
    go?.(page, slug);
  };
  return (
    <div className="qb-public">
      <div className="qb-wrap">
        <header className="qb-top">
          <Link go={goTo} to="home" className="qb-name">
            <Mark size={28} color="currentColor" accent="#E44724" />
            Quinntyne Brown
          </Link>
          <button
            type="button"
            className="qb-menu"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav className={open ? "qb-open" : ""} aria-label="Site navigation">
            {nav.map(([page, name]) => (
              <button
                type="button"
                key={page}
                aria-current={
                  page === active || (page === "source" && active === "project")
                    ? "page"
                    : undefined
                }
                onClick={() => {
                  goTo(page);
                  window.scrollTo({ top: 0 });
                }}
              >
                {name}
                {page === "contact" && <ArrowUpRight size={15} />}
              </button>
            ))}
          </nav>
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer className="qb-footer">
          <Link to="home" go={goTo} className="qb-name">
            <Mark size={24} color="currentColor" accent="#E44724" />
            Quinntyne Brown
          </Link>
          <div>
            <a href={hub} target="_blank" rel="noreferrer">
              GitHub
              <ArrowUpRight size={14} />
            </a>
            <Link to="contact" go={goTo}>
              Contact
              <ArrowRight size={14} />
            </Link>
          </div>
          <button type="button" onClick={() => window.scrollTo({ top: 0 })}>
            Back to top
            <ArrowUp size={14} />
          </button>
        </footer>
      </div>
    </div>
  );
}

export const projects = [
  {
    slug: "tutti",
    name: "Tutti",
    tech: ".NET / Angular",
    purpose: "Share coding jobs across computers on one local network.",
    question:
      "What if the computers on my desk could work on the same backlog?",
    body: "I wanted to give a coding job to a group of machines and let the right one pick it up. Tutti runs a small service on each computer. The services find one another, compare capabilities and agree on who takes the next job.",
    steps: [
      [
        "Join",
        "A node announces itself on the local network and advertises its available tools.",
      ],
      [
        "Pick up work",
        "A worker with the right tools takes a job and runs it through a local coding agent.",
      ],
      [
        "Stay in sync",
        "The peers keep a shared record of progress, so I can check the result from another machine.",
      ],
    ],
  },
  {
    slug: "tutti-protocol",
    name: "Tutti Protocol",
    tech: "C# / TypeScript",
    purpose:
      "Give Tutti and Mission Control a shared language for telemetry and commands.",
    question: "How do I keep a packet reader and its writer in agreement?",
    body: "When a node sends a health update, the dashboard needs to know how to read each field. I keep the packet layout and the code that reads it together in one repository.",
    steps: [
      [
        "Describe",
        "Define the structure of telemetry, commands and replies as CCSDS packets.",
      ],
      [
        "Generate",
        "Produce packet codecs in C# and clients for Angular and .NET from the same definitions.",
      ],
      [
        "Connect",
        "Use the generated clients to keep Mission Control in step with the nodes.",
      ],
    ],
  },
  {
    slug: "gattsby",
    name: "Gattsby",
    tech: "Web Bluetooth",
    purpose:
      "Explore how a browser could identify nearby fitness devices and describe their capabilities.",
    question: "What can a browser learn about a treadmill?",
    body: "Fitness equipment varies, even when two machines look alike. Gattsby is a design for collecting evidence about a device and turning that into a profile a developer can use. The repository contains the requirements for that idea.",
    steps: [
      [
        "Identify",
        "Start with the device the operator selects in the browser.",
      ],
      [
        "Inspect",
        "Record the Bluetooth services and characteristics the device makes available.",
      ],
      [
        "Document",
        "Separate metrics the browser can read from capabilities that still need verification.",
      ],
    ],
  },
];
