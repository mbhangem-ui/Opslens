"use client";

import dynamic from "next/dynamic";
import { formatCount, formatDate, formatDuration, formatPercent } from "@/lib/format";
import type { MiningResult } from "@/lib/mining";
import { MODES, type Mode } from "@/lib/modes";

const ProcessMap = dynamic(() => import("./ProcessMap"), {
  ssr: false,
  loading: () => <div className="pm-loading">Preparing the map…</div>,
});

interface ResultsViewProps {
  result: MiningResult;
  datasetName: string;
  mode: Mode;
  warnings: string[];
}

function Kpi({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="kpi">
      <span className="kpi-label">{label}</span>
      <strong className="kpi-value">{value}</strong>
      <span className="kpi-hint">{hint}</span>
    </div>
  );
}

export default function ResultsView({ result, datasetName, mode, warnings }: ResultsViewProps) {
  const config = MODES[mode];
  const happyPath = result.variants[0];

  return (
    <div className="results">
      <div className="results-heading">
        <span className={`mode-badge mode-${mode}`}>{config.label} mode</span>
        <h1>{datasetName}</h1>
        <p>
          {formatDate(result.rangeStart)} → {formatDate(result.rangeEnd)} ·{" "}
          {formatCount(result.events)} events · {result.activities} activities ·{" "}
          {formatCount(result.cases)} cases
        </p>
      </div>

      {warnings.length > 0 && (
        <ul className="warnings">
          {warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}

      <div className="kpi-grid">
        <Kpi label="Cases" value={formatCount(result.cases)} hint="journeys analysed" />
        <Kpi
          label="Avg lead time"
          value={formatDuration(result.avgLeadTimeMs)}
          hint={`median ${formatDuration(result.medianLeadTimeMs)}`}
        />
        <Kpi
          label="Rework rate"
          value={formatPercent(result.reworkRate)}
          hint="cases that repeat a step"
        />
        <Kpi
          label="Variants"
          value={formatCount(result.variants.length)}
          hint={`happy path ${formatPercent(happyPath?.share ?? 0)}`}
        />
        <Kpi
          label="Top bottleneck"
          value={result.bottlenecks[0] ? formatDuration(result.bottlenecks[0].avgWaitMs) : "–"}
          hint={result.bottlenecks[0]?.label ?? "nothing yet"}
        />
      </div>

      <div className="results-columns">
        <section className="result-card map-card">
          <header className="result-card-head">
            <h2>Process map</h2>
            <span>thick = frequent · red dashed = rework</span>
          </header>
          <ProcessMap nodes={result.nodes} edges={result.edges} />
        </section>

        <aside className="results-side">
          <section className="result-card">
            <h2>Bottlenecks</h2>
            {result.bottlenecks.length === 0 ? (
              <p className="empty-note">No repeated transitions yet.</p>
            ) : (
              <ol className="bottleneck-list">
                {result.bottlenecks.map((bottleneck, index) => (
                  <li key={bottleneck.label}>
                    <span className="rank">{index + 1}</span>
                    <div>
                      <strong>{bottleneck.label}</strong>
                      <span>
                        {formatDuration(bottleneck.avgWaitMs)} avg wait · {bottleneck.count}×
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="result-card">
            <h2>Automation candidates</h2>
            {result.automation.length === 0 ? (
              <p className="empty-note">Not enough data yet.</p>
            ) : (
              <ul className="automation-list">
                {result.automation.map((candidate) => (
                  <li key={candidate.activity}>
                    <strong>{candidate.activity}</strong>
                    <span>{candidate.reason}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>

      <section className="result-card">
        <h2>Variants</h2>
        <div className="table-scroll">
          <table className="variants-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Path</th>
                <th>Cases</th>
                <th>Share</th>
                <th>Avg time</th>
              </tr>
            </thead>
            <tbody>
              {result.variants.slice(0, 8).map((variant, index) => (
                <tr key={variant.key}>
                  <td>{index + 1}</td>
                  <td className="variant-path" title={variant.key}>
                    {variant.path.join(" → ")}
                  </td>
                  <td>{variant.count}</td>
                  <td>{formatPercent(variant.share)}</td>
                  <td>{formatDuration(variant.avgDurationMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
