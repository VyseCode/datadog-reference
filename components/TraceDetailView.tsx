"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DemoNote, ErrorState, PageHeading, StatusPill } from "@/components/ui";
import type { TraceRecord } from "@/lib/telemetry";

type TraceDetail = TraceRecord & {
  spans: { service: string; name: string; durationMs: number; depth: number; status: string }[];
};

export function TraceDetailView({ id }: { id: string }) {
  const [trace, setTrace] = useState<TraceDetail | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/traces/${encodeURIComponent(id)}`);
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Could not load trace");
        if (active) setTrace(body.trace);
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load trace");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [id, retry]);

  return (
    <>
      <PageHeading
        eyebrow="Application performance / Trace detail"
        title={trace?.operation ?? "Trace detail"}
        description={loading ? "Loading request timeline…" : `Trace ${id}`}
        actions={<Link className="button" href="/apm/traces">← All traces</Link>}
      />
      <div style={{ display: "grid", gap: 13 }}>
        <DemoNote>Trace data is a locally generated sample and does not represent live customer traffic.</DemoNote>
        {error && <ErrorState message={error} onRetry={() => setRetry((value) => value + 1)} />}
        {loading && !trace ? (
          <div className="panel" style={{ padding: 18 }}><div className="skeleton" style={{ height: 190 }} /></div>
        ) : trace ? (
          <>
            <div className="trace-summary">
              {[
                { label: "Trace ID", value: trace.id },
                { label: "Total duration", value: `${trace.durationMs.toLocaleString()} ms` },
                { label: "Services touched", value: "5" },
                { label: "Outcome", value: trace.status === "error" ? "Error" : "Successful" },
              ].map((item) => (
                <div className="panel summary-tile" key={item.label}>
                  <div className="summary-label">{item.label}</div>
                  <div className="summary-value" style={{ fontSize: item.label === "Trace ID" ? 11 : undefined }}>
                    {item.label === "Outcome" ? (
                      <StatusPill status={trace.status === "error" ? "error" : "ok"}>{item.value}</StatusPill>
                    ) : item.value}
                  </div>
                </div>
              ))}
            </div>
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">Span waterfall</h2>
                  <div className="panel-subtitle">A request timeline across service boundaries</div>
                </div>
                <span className="mono">{new Date(trace.timestamp).toLocaleTimeString()}</span>
              </div>
              <div className="panel-body">
                {trace.spans.map((span, index) => (
                  <div className="span-row" key={`${span.service}-${span.name}-${index}`}>
                    <div style={{ paddingLeft: span.depth * 15 }}>
                      <div className="span-name">{span.name}</div>
                      <div className="span-service">{span.service}</div>
                    </div>
                    <div className="span-bar-track" title={`${span.durationMs} ms`}>
                      <div
                        className={`span-bar ${span.status === "error" ? "error" : ""}`}
                        style={{ width: `${Math.min(100, Math.max(4, (span.durationMs / trace.durationMs) * 100))}%` }}
                      />
                    </div>
                    <div className="span-duration">{span.durationMs} ms</div>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : !error ? (
          <div className="panel"><div className="empty-state"><div className="empty-title">Trace not found</div><div className="empty-description">This trace ID is not in the seeded sample.</div></div></div>
        ) : null}
      </div>
    </>
  );
}
