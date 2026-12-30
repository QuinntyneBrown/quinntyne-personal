import React, { useState } from "react";
import { Go, Page } from "./PublicPersonal";
import Home from "./Home";
import About from "./About";
import Source from "./Source";
import Project from "./Project";
import Consulting from "./Consulting";
import Photography from "./Photography";
import Contact from "./Contact";
export const viewport = "web";
export const folders = [
  {
    id: "profile",
    name: "Profile",
    screens: ["qE3GaSLvjVfe2aDaLAYEKU", "i4tj7omakXaXfqeGwKqUNp"],
  },
  {
    id: "code",
    name: "Software",
    screens: [
      "mqnyAzfpbQaDvrs5dGePy3",
      "vVGNhMpJK8SjdKBBQoeSsu",
      "jMCtiBUwft32UabJssf8zp",
    ],
  },
  {
    id: "portfolio",
    name: "Photography and contact",
    screens: ["xyq39nJskb9BzLDKEZZrM6", "fKkkmNs27sxMETtwFAdjhP"],
  },
];
export const args = {
  contactEmail: "hello@quinton.com",
  portfolioUrl: "../portfolio/index.html",
};
export const argTypes = {
  contactEmail: { control: "text" },
  portfolioUrl: { control: "text" },
};
export const pages: Record<string, Page> = {
  qE3GaSLvjVfe2aDaLAYEKU: "home",
  i4tj7omakXaXfqeGwKqUNp: "about",
  mqnyAzfpbQaDvrs5dGePy3: "source",
  vVGNhMpJK8SjdKBBQoeSsu: "project",
  jMCtiBUwft32UabJssf8zp: "consulting",
  xyq39nJskb9BzLDKEZZrM6: "photo",
  fKkkmNs27sxMETtwFAdjhP: "contact",
};
type Props = Partial<typeof args> & { start?: string };
export default function Prototype(props: Props) {
  const { start, contactEmail, portfolioUrl } = { ...args, ...props };
  const [page, setPage] = useState<Page>(() => pages[start ?? ""] || "home");
  const [slug, setSlug] = useState<string>();
  const go: Go = (page, key) => {
    setPage(page);
    setSlug(key);
  };
  if (page === "about") return <About go={go} />;
  if (page === "source") return <Source go={go} />;
  if (page === "project") return <Project go={go} slug={slug || "tutti"} />;
  if (page === "consulting") return <Consulting go={go} />;
  if (page === "photo")
    return <Photography go={go} portfolioUrl={portfolioUrl} />;
  if (page === "contact")
    return <Contact go={go} address={contactEmail} topic={slug || "general"} />;
  return <Home go={go} />;
}
