"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowIcon, ServiceIcon, type ServiceVariant } from "./Icons";
import { useEnterOnce, useIsMobile } from "./hooks";
import { playFade, playRise, playTitle } from "./motion";

const SERVICES: { variant: ServiceVariant; title: string; description: string }[] = [
  {
    variant: "watch",
    title: "Discover the flow",
    description: "We rebuild your actual process from a CSV, not the diagram on the wall.",
  },
  {
    variant: "compliance",
    title: "Diagnose delays",
    description: "Bottlenecks, rework loops and waits, ranked by the time they cost you.",
  },
  {
    variant: "testing",
    title: "Automate the wins",
    description: "The steps worth automating, with the hours you would get back.",
  },
];

interface ServicesPanelProps {
  u: number;
  reduced: boolean;
}

interface ServiceCardProps {
  index: number;
  variant: ServiceVariant;
  title: string;
  description: string;
  u: number;
  reduced: boolean;
  mobile: boolean;
  active: number | null;
  onActive: (index: number | null) => void;
}

function ServiceCard({
  index,
  variant,
  title,
  description,
  u,
  reduced,
  mobile,
  active,
  onActive,
}: ServiceCardProps) {
  const ref = useRef<HTMLElement>(null);
  const isOn = active === index;

  useEffect(() => {
    if (reduced || !mobile || !ref.current) return;
    ref.current.style.visibility = "hidden";
  }, [reduced, mobile]);

  useEnterOnce(
    ref,
    "0px 0px -8% 0px",
    () => {
      const element = ref.current;
      if (!element || reduced) return;
      element.style.visibility = "visible";
      playRise(element, u, 0, true);
    },
    mobile && !reduced
  );

  return (
    <article
      ref={ref}
      className={`card${isOn ? " on" : ""}`}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onActive(isOn ? null : index);
        }
      }}
      onClick={(event) => {
        if (!window.matchMedia("(hover: none)").matches) return;
        if ((event.target as HTMLElement).closest("a")) return;
        onActive(isOn ? null : index);
      }}
    >
      <div className="face face-base" aria-hidden="true">
        <span className="num-tab">/0{index + 1}</span>
        <h3 className="card-title">{title}</h3>
        <span className="learn">
          Learn more
          <span className="mini-arrow">
            <ArrowIcon />
          </span>
        </span>
      </div>

      <div className="face face-fill">
        <span className="num-tab" aria-hidden="true">
          /0{index + 1}
        </span>
        <h3 className="card-title">{title}</h3>
        <p className="card-desc">{description}</p>
        <a className="learn" href="#contact">
          Learn more
          <span className="mini-arrow">
            <ArrowIcon />
          </span>
        </a>
      </div>

      <div className="card-icon" aria-hidden="true">
        <ServiceIcon variant={variant} />
      </div>
    </article>
  );
}

export default function ServicesPanel({ u, reduced }: ServicesPanelProps) {
  const mobile = useIsMobile();
  const panelRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (reduced) return;
    if (titleRef.current) titleRef.current.style.visibility = "hidden";
    if (paraRef.current) paraRef.current.style.opacity = "0";
    if (linkRef.current) linkRef.current.style.opacity = "0";
    if (!mobile) {
      panelRef.current?.querySelectorAll<HTMLElement>(".card").forEach((card) => {
        card.style.visibility = "hidden";
      });
    }
  }, [reduced, mobile]);

  useEnterOnce(
    panelRef,
    mobile ? "0px 0px -40% 0px" : "0px 0px -75% 0px",
    () => {
      if (reduced) return;
      if (titleRef.current) {
        titleRef.current.style.visibility = "visible";
        playTitle(titleRef.current, u);
      }
      if (paraRef.current) playFade(paraRef.current, 650, 330);
      if (linkRef.current) playFade(linkRef.current, 650, 450);

      if (!mobile) {
        panelRef.current?.querySelectorAll<HTMLElement>(".card").forEach((card, index) => {
          card.style.visibility = "visible";
          playRise(card, u, [0, 333, 667][index] ?? 0);
        });
      }
    },
    !reduced
  );

  return (
    <section className="panel panel-services" id="services" ref={panelRef}>
      <h2 className="panel-title" ref={titleRef}>
        How can OpsLens help?
      </h2>
      <div className="panel-hairline" aria-hidden="true" />
      <p className="panel-para" ref={paraRef}>
        From the first upload to the next decision, we give you the visibility to see where work
        really goes &mdash; so you can cut delays, meet deadlines and build processes that hold up.
      </p>
      <a className="panel-link" href="#services" ref={linkRef}>
        <span className="arrow-circle arrow-circle-light">
          <ArrowIcon />
        </span>
        Services
      </a>

      <div className="cards-grid">
        {SERVICES.map((service, index) => (
          <ServiceCard
            key={service.title}
            index={index}
            variant={service.variant}
            title={service.title}
            description={service.description}
            u={u}
            reduced={reduced}
            mobile={mobile}
            active={active}
            onActive={setActive}
          />
        ))}
      </div>
    </section>
  );
}
