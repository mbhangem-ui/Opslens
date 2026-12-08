"use client";

import Link from "next/link";
import { MODES, type Mode } from "@/lib/modes";
import { ArrowIcon, HeroGraph, LayersIcon, LogoMark } from "./Icons";

interface HeroProps {
  mode: Mode;
  onMode: (mode: Mode) => void;
}

const NAV = [
  { label: "Product", href: "#top" },
  { label: "Demo", href: "/analyze" },
  { label: "Sources", href: "#partners" },
  { label: "Contact", href: "#contact" },
];

/**
 * Hero. Everything is absolutely positioned inside the stage, using the
 * brief's 1440x900 grid translated to stage-relative coordinates.
 */
export default function Hero({ mode, onMode }: HeroProps) {
  const config = MODES[mode];

  return (
    <section className="hero-frame" id="top">
      <div className="hero-stage">
        {/* frame-coloured notch tabs */}
        <div className="tab tab-logo" aria-hidden="true" />
        <div className="tab tab-right" aria-hidden="true" />
        <div className="tab tab-mode" aria-hidden="true" />

        {/* concave fillets that soften the notch corners */}
        <div className="fillet f1" aria-hidden="true" />
        <div className="fillet f2" aria-hidden="true" />
        <div className="fillet f3" aria-hidden="true" />
        <div className="fillet f4" aria-hidden="true" />
        <div className="fillet f5" aria-hidden="true" />
        <div className="fillet f6" aria-hidden="true" />

        <a className="logo" href="#top" aria-label="OpsLens home">
          <span className="logo-mark">
            <LogoMark />
          </span>
          <span>OPSLENS</span>
        </a>

        <nav className="nav-pill" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.label} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="right-pills">
          <Link className="pill pill-ghost" href="/analyze">
            Demo
          </Link>
          <Link className="pill pill-solid" href="/analyze">
            Try OpsLens
            <span className="arrow-circle">
              <ArrowIcon />
            </span>
          </Link>
        </div>

        <div className="hero-copy">
          <h1 aria-label="Calm clarity for busy teams.">
            <span>Calm clarity</span>
            <span className="line2">
              <LayersIcon />
              <span>for busy teams.</span>
            </span>
          </h1>

          <a className="contact-row" href="#contact">
            <span className="arrow-circle arrow-circle-dark">
              <ArrowIcon />
            </span>
            Contact Us
            <span className="contact-rule" aria-hidden="true" />
          </a>
          <div className="full-rule" aria-hidden="true" />
          <p>
            OpsLens turns a spreadsheet of events into the map of how your campus or business
            actually runs &mdash; where time leaks, where work loops back, and what to automate
            next.
          </p>
        </div>

        {/* generated hero art: velvet gradient sheets + a live sample graph */}
        <div className="hero-media" aria-hidden="true">
          <div className="sheets">
            <span className="sheet sheet-a" />
            <span className="sheet sheet-b" />
            <span className="sheet sheet-c" />
            <span className="sheet sheet-d" />
          </div>
          <div className="graph-card">
            <div className="graph-head">
              <span className="live-dot" />
              <span>Live sample</span>
              <span className="graph-mode">{config.label}</span>
            </div>
            <HeroGraph mode={mode} activities={config.activities} />
            <div className="graph-foot">
              <span>
                avg lead <b>{config.lead}</b>
              </span>
              <span>
                rework <b>{config.rework}</b>
              </span>
            </div>
          </div>
        </div>

        <div className="mode-tab">
          <span className="mode-label">Mood</span>
          <div className="mode-pills" role="group" aria-label="Workspace mood">
            <button
              type="button"
              className="mode-pill"
              aria-pressed={mode === "campus"}
              onClick={() => onMode("campus")}
            >
              Campus
            </button>
            <button
              type="button"
              className="mode-pill"
              aria-pressed={mode === "industry"}
              onClick={() => onMode("industry")}
            >
              Industry
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
