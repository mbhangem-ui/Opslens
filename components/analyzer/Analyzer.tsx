"use client";

import Link from "next/link";
import Papa from "papaparse";
import { useCallback, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/landing/Icons";
import {
  detectColumns,
  mine,
  toEvents,
  type ColumnMapping,
  type MiningResult,
} from "@/lib/mining";
import { MODE_STORAGE_KEY, isMode, type Mode } from "@/lib/modes";
import { SAMPLE_LOGS } from "@/lib/sample-logs";
import ResultsView from "./ResultsView";

type Stage = "upload" | "mapping" | "results";

interface Dataset {
  name: string;
  mode: Mode;
  headers: string[];
  rows: Record<string, string>[];
}

const MAPPING_FIELDS = [
  { key: "caseId", label: "Case ID", required: true },
  { key: "activity", label: "Activity", required: true },
  { key: "timestamp", label: "Timestamp", required: true },
  { key: "resource", label: "Resource (optional)", required: false },
] as const;

const MAX_FILE_BYTES = 10 * 1024 * 1024;

const SAMPLE_ROWS = [
  ["#1001", "Order placed", "2026-01-05 09:12"],
  ["#1001", "Payment confirmed", "2026-01-05 09:15"],
  ["#1001", "Packed", "2026-01-05 14:40"],
  ["#1002", "Order placed", "2026-01-05 10:31"],
  ["#1002", "Payment failed", "2026-01-05 10:33"],
];

export default function Analyzer() {
  const [stage, setStage] = useState<Stage>("upload");
  const [mode, setMode] = useState<Mode>("campus");
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [result, setResult] = useState<MiningResult | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is client-only; sync after hydration
    if (isMode(saved)) setMode(saved);
  }, []);

  const changeMode = (next: Mode) => {
    setMode(next);
    window.localStorage.setItem(MODE_STORAGE_KEY, next);
  };

  const runMining = useCallback((rows: Record<string, string>[], map: ColumnMapping, data: Dataset) => {
    const parsed = toEvents(rows, map);
    if (parsed.events.length === 0) {
      setWarnings(
        parsed.warnings.length > 0
          ? parsed.warnings
          : ["No readable events found. Check the column mapping."]
      );
      return;
    }
    setWarnings(parsed.warnings);
    setDataset(data);
    setMapping(map);
    setResult(mine(parsed.events));
    setStage("results");
  }, []);

  const loadSample = (sampleMode: Mode) => {
    const sample = SAMPLE_LOGS[sampleMode];
    const parsed = Papa.parse<Record<string, string>>(sample.csv, {
      header: true,
      skipEmptyLines: true,
    });
    const headers = parsed.meta.fields ?? [];
    const data: Dataset = { name: sample.name, mode: sampleMode, headers, rows: parsed.data };
    const detected = detectColumns(headers);
    if (!detected) {
      setDataset(data);
      setMapping({ caseId: headers[0] ?? "", activity: headers[1] ?? "", timestamp: headers[2] ?? "" });
      setStage("mapping");
      return;
    }
    runMining(parsed.data, detected, data);
  };

  const onFile = async (file: File) => {
    if (file.size > MAX_FILE_BYTES) {
      setWarnings([
        `That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. Please keep event logs under 10 MB.`,
      ]);
      return;
    }
    const text = await file.text();
    const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
    const headers = parsed.meta.fields ?? [];
    if (headers.length === 0 || parsed.data.length === 0) {
      setWarnings(["That file looks empty or has no header row."]);
      return;
    }
    const data: Dataset = {
      name: file.name.replace(/\.csv$/i, ""),
      mode,
      headers,
      rows: parsed.data,
    };
    setDataset(data);
    setMapping(detectColumns(headers) ?? { caseId: "", activity: "", timestamp: "" });
    setWarnings(
      parsed.errors.slice(0, 2).map((error) => `CSV warning: ${error.message} (row ${error.row ?? "?"})`)
    );
    setStage("mapping");
  };

  const downloadSample = (sampleMode: Mode) => {
    const blob = new Blob([SAMPLE_LOGS[sampleMode].csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `opslens-${sampleMode}-sample.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setStage("upload");
    setDataset(null);
    setMapping(null);
    setResult(null);
    setWarnings([]);
  };

  const sample = SAMPLE_LOGS[mode];
  const canAnalyze = Boolean(mapping?.caseId && mapping.activity && mapping.timestamp);

  return (
    <div className="analyzer">
      <header className="analyzer-bar">
        <Link className="analyzer-logo" href="/">
          <span className="analyzer-logo-mark">
            <LogoMark />
          </span>
          OPSLENS
        </Link>
        <div className="analyzer-modes" role="group" aria-label="Workspace mood">
          <button type="button" aria-pressed={mode === "campus"} onClick={() => changeMode("campus")}>
            Campus
          </button>
          <button
            type="button"
            aria-pressed={mode === "industry"}
            onClick={() => changeMode("industry")}
          >
            Industry
          </button>
        </div>
        <div className="analyzer-actions">
          {stage === "results" && (
            <button type="button" className="ghost-btn light" onClick={reset}>
              New log
            </button>
          )}
          <Link className="ghost-btn light" href="/">
            ← Home
          </Link>
        </div>
      </header>

      <main className="analyzer-main">
        {stage === "upload" && (
          <section className="upload-hero">
            <h1>See your process, not your org chart.</h1>
            <p className="upload-sub">
              OpsLens reads an <strong>event log</strong> - a CSV of what happened, when - and shows
              the workflow hiding inside it: bottlenecks, rework loops, variants and automation
              wins. No account, no server, nothing leaves your browser.
            </p>

            <div
              className={`dropzone${dragging ? " dragging" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                const file = event.dataTransfer.files?.[0];
                if (file) void onFile(file);
              }}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                hidden
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void onFile(file);
                  event.target.value = "";
                }}
              />
              <span className="drop-icon" aria-hidden="true">
                ↑
              </span>
              <strong>Drop your CSV here</strong>
              <span>
                or{" "}
                <button type="button" onClick={() => fileRef.current?.click()}>
                  browse files
                </button>
              </span>
              <small>Needs case id, activity and timestamp columns - we detect them for you.</small>
            </div>

            {warnings.length > 0 && (
              <ul className="warnings">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            )}

            <div className="sample-block">
              <div className="sample-head">
                <h2>No log handy? Use ours.</h2>
                <div className="sample-modes" role="group" aria-label="Sample mode">
                  <button
                    type="button"
                    aria-pressed={mode === "campus"}
                    onClick={() => changeMode("campus")}
                  >
                    Campus
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === "industry"}
                    onClick={() => changeMode("industry")}
                  >
                    Industry
                  </button>
                </div>
              </div>
              <div className="sample-card">
                <div>
                  <strong>{sample.name}</strong>
                  <p>{sample.description}</p>
                </div>
                <div className="sample-actions">
                  <button type="button" className="primary-btn" onClick={() => loadSample(mode)}>
                    Try it →
                  </button>
                  <button type="button" className="ghost-btn" onClick={() => downloadSample(mode)}>
                    Download CSV
                  </button>
                </div>
              </div>
            </div>

            <div className="explainer">
              <h2>What is an event log?</h2>
              <p>
                Every row is one thing that happened: a <strong>case id</strong> (which journey),
                an <strong>activity</strong> (what happened) and a <strong>timestamp</strong> (when).
                That is all OpsLens needs.
              </p>
              <table>
                <thead>
                  <tr>
                    <th>order_id</th>
                    <th>activity</th>
                    <th>timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_ROWS.map((row) => (
                    <tr key={row.join("-")}>
                      {row.map((cell) => (
                        <td key={cell}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="explainer-note">
                Any system that records “who did what, when” can export one: ERP, helpdesk, LMS,
                e-commerce, admission portals.
              </p>
            </div>
          </section>
        )}

        {stage === "mapping" && dataset && mapping && (
          <section className="mapping-card">
            <h1>Map your columns</h1>
            <p>We detected these columns. Adjust anything that looks off, then analyze.</p>

            <div className="mapping-grid">
              {MAPPING_FIELDS.map((field) => (
                <label key={field.key}>
                  <span>
                    {field.label}
                    {field.required ? " *" : ""}
                  </span>
                  <select
                    value={mapping[field.key] ?? ""}
                    onChange={(event) =>
                      setMapping({
                        ...mapping,
                        [field.key]: event.target.value || undefined,
                      })
                    }
                  >
                    <option value="">{field.required ? "Select…" : "None"}</option>
                    {dataset.headers.map((header) => (
                      <option key={header} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <table className="preview-table">
              <thead>
                <tr>
                  {dataset.headers.slice(0, 5).map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dataset.rows.slice(0, 5).map((row, index) => (
                  <tr key={index}>
                    {dataset.headers.slice(0, 5).map((header) => (
                      <td key={header}>{row[header]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            {warnings.length > 0 && (
              <ul className="warnings">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            )}

            <div className="mapping-actions">
              <button type="button" className="ghost-btn" onClick={reset}>
                Cancel
              </button>
              <button
                type="button"
                className="primary-btn"
                disabled={!canAnalyze}
                onClick={() => runMining(dataset.rows, mapping, dataset)}
              >
                Analyze log
              </button>
            </div>
          </section>
        )}

        {stage === "results" && result && dataset && (
          <ResultsView
            result={result}
            datasetName={dataset.name}
            mode={dataset.mode}
            warnings={warnings}
          />
        )}
      </main>
    </div>
  );
}
