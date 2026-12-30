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
export const pages: Record<Page, string> = {
  home: "qE3GaSLvjVfe2aDaLAYEKU",
  about: "i4tj7omakXaXfqeGwKqUNp",
  source: "mqnyAzfpbQaDvrs5dGePy3",
  project: "vVGNhMpJK8SjdKBBQoeSsu",
  consulting: "jMCtiBUwft32UabJssf8zp",
  photo: "xyq39nJskb9BzLDKEZZrM6",
  contact: "fKkkmNs27sxMETtwFAdjhP",
};
const pageByStart: Record<string, Page> = Object.fromEntries(
  Object.entries(pages).map(([name, id]) => [id, name as Page]),
);
type Props = Partial<typeof args> & { start?: string };
export default function Prototype(props: Props) {
  const { start, contactEmail, portfolioUrl } = { ...args, ...props };
  const [page, setPage] = useState<Page>(
    () => pageByStart[start ?? ""] || (start && start in pages ? (start as Page) : "home"),
  );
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
