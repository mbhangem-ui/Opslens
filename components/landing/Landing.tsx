"use client";

import { useCallback, useEffect, useState } from "react";
import Hero from "./Hero";
import ServicesPanel from "./ServicesPanel";
import SourcesPanel from "./SourcesPanel";
import { useLenis, useReducedMotion, useU } from "./hooks";
import { MODE_STORAGE_KEY, isMode, type Mode } from "@/lib/modes";

export default function Landing() {
  const u = useU();
  const reduced = useReducedMotion();
  useLenis(!reduced);

  const [mode, setMode] = useState<Mode>("campus");

  useEffect(() => {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is client-only; sync after hydration
    if (isMode(saved)) setMode(saved);
  }, []);

  const chooseMode = useCallback((next: Mode) => {
    setMode(next);
    window.localStorage.setItem(MODE_STORAGE_KEY, next);
  }, []);

  return (
    <main className="landing" data-mode={mode}>
      <Hero mode={mode} onMode={chooseMode} />
      <SourcesPanel u={u} reduced={reduced} />
      <ServicesPanel u={u} reduced={reduced} />
    </main>
  );
}
