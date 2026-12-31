import React, { useState } from "react";
import { Go, Page, portfolio } from "./PublicPersonal";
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
    screens: ["khjHdRGnhDyRdRN3r3xQ2p", "cpBXzLgSYwneo3rUgnhhSP"],
  },
  {
    id: "code",
    name: "Software",
    screens: [
      "aTWxLxRiZsDtaidwxxweqs",
      "iCdVL3wEvBkryTsT5mr3QL",
      "i5SKNfPHpmW4D35A6UQ9Fd",
    ],
  },
  {
    id: "portfolio",
    name: "Photography and contact",
    screens: ["wv1oPbTW4PwuYLGRL9geog", "xzV6vLgFfJReSDBWSHLyq2"],
  },
];
export const args = {
  contactEmail: "hello@quinton.com",
  portfolioUrl: portfolio,
};
export const argTypes = {
  contactEmail: { control: "text" },
  portfolioUrl: { control: "text" },
};
export const pages: Record<Page, string> = {
  home: "khjHdRGnhDyRdRN3r3xQ2p",
  about: "cpBXzLgSYwneo3rUgnhhSP",
  source: "aTWxLxRiZsDtaidwxxweqs",
  project: "iCdVL3wEvBkryTsT5mr3QL",
  consulting: "i5SKNfPHpmW4D35A6UQ9Fd",
  photo: "wv1oPbTW4PwuYLGRL9geog",
  contact: "xzV6vLgFfJReSDBWSHLyq2",
};
const legacyPages: Record<Page, string> = {
  home: "qE3GaSLvjVfe2aDaLAYEKU",
  about: "i4tj7omakXaXfqeGwKqUNp",
  source: "mqnyAzfpbQaDvrs5dGePy3",
  project: "vVGNhMpJK8SjdKBBQoeSsu",
  consulting: "jMCtiBUwft32UabJssf8zp",
  photo: "xyq39nJskb9BzLDKEZZrM6",
  contact: "fKkkmNs27sxMETtwFAdjhP",
};
const pageByStart: Record<string, Page> = Object.fromEntries(
  [...Object.entries(pages), ...Object.entries(legacyPages)].map(([name, id]) => [id, name as Page]),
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
