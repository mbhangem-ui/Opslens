"use client";

import { useEffect, useRef } from "react";
import { ArrowIcon, SourceMark, type SourceName } from "./Icons";
import { useEnterOnce, useMarquee } from "./hooks";
import { playFade, playTitle } from "./motion";

const SOURCES: { name: SourceName; label: string }[] = [
  { name: "ERP", label: "ERP" },
  { name: "CRM", label: "CRM" },
  { name: "Helpdesk", label: "Helpdesk" },
  { name: "LMS", label: "LMS" },
  { name: "Commerce", label: "Commerce" },
];

interface SourcesPanelProps {
  u: number;
  reduced: boolean;
}

export default function SourcesPanel({ u, reduced }: SourcesPanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    if (titleRef.current) titleRef.current.style.visibility = "hidden";
    if (paraRef.current) paraRef.current.style.opacity = "0";
    if (linkRef.current) linkRef.current.style.opacity = "0";
  }, [reduced]);

  useEnterOnce(
    panelRef,
    "0px 0px -75% 0px",
    () => {
      if (reduced) return;
      if (titleRef.current) {
        titleRef.current.style.visibility = "visible";
        playTitle(titleRef.current, u);
      }
      if (paraRef.current) playFade(paraRef.current, 650, 330);
      if (linkRef.current) playFade(linkRef.current, 650, 450);
    },
    !reduced
  );

  useMarquee(trackRef, setRef, 90, u, !reduced);

  return (
    <section className="panel panel-partners" id="partners" ref={panelRef}>
      <h2 className="panel-title" ref={titleRef}>
        Plays well with
      </h2>
      <div className="panel-hairline" aria-hidden="true" />
      <p className="panel-para" ref={paraRef}>
        Your process already leaves a trail in the tools you use. Export the log and OpsLens reads
        it &mdash; no integrations, no setup, no data leaving the browser.
      </p>
      <a className="panel-link" id="contact" href="#contact" ref={linkRef}>
        <span className="arrow-circle arrow-circle-light">
          <ArrowIcon />
        </span>
        Contact Us
      </a>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track" ref={trackRef}>
          {Array.from({ length: 4 }).map((_, setIndex) => (
            <div
              className="marquee-set"
              key={setIndex}
              ref={setIndex === 0 ? setRef : undefined}
              aria-hidden={setIndex > 0}
            >
              {SOURCES.map((source) => (
                <div className="source-card" key={source.name}>
                  <SourceMark name={source.name} />
                  <span>{source.label}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
