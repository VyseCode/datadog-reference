"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DemoNote, EmptyState, ErrorState, PageHeading, RangeSelect, StatusPill, type Range } from "@/components/ui";
import type { TraceRecord } from "@/lib/telemetry";

type TracesResponse = { items: TraceRecord[]; total: number; services: string[] };

export function TracesView() {
  const [query, setQuery] = useState("");
  const [service, setService] = useState("all");
  const [range, setRange] = useState<Range>("1h");
  const [data, setData] = useState<TracesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ q: query, service, range });
        const response = await fetch(`/api/traces?${params}`);
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Could not load traces");
        if (active) setData(body);
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load traces");
      } finally {
        if (active) setLoading(false);
      }
    }, 140);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, service, range, retry]);

  const stats = useMemo(() => {
    const traces = data?.items ?? [];
    const errors = traces.filter((trace) => trace.status === "error").length;
    const average = traces.length
      ? Math.round(traces.reduce((total, trace) => total + trace.durationMs, 0) / traces.length)
      : 0;
    return { total: data?.total ?? 0, errors, average };
  }, [data]);

  return (
    <>
      <PageHeading
        eyebrow="Application performance / Traces"
        title="Trace explorer"
        description="Follow a request from the edge through every service and dependency."
        actions={<RangeSelect value={range} onChange={setRange} />}
      />
      <div style={{ display: "grid", gap: 13 }}>
        <DemoNote>Trace spans and durations are sample telemetry generated locally; no APM agent is connected.</DemoNote>
        <div className="trace-summary">
          {[
            { label: "Traces in range", value: loading ? "…" : stats.total.toString() },
            { label: "Error traces", value: loading ? "…" : stats.errors.toString() },
            { label: "Average duration", value: loading ? "…" : `${stats.average} ms` },
            { label: "Instrumented services", value: "8" },
          ].map((item) => (
            <div className="panel summary-tile" key={item.label}>
              <div className="summary-label">{item.label}</div>
              <div className="summary-value">{item.value}</div>
            </div>
          ))}
        </div>
        <section className="panel">
          <div className="toolbar">
            <label className="search-wrap" style={{ flex: "1 1 270px" }}>
              <span aria-hidden="true" className="search-glyph">⌕</span>
              <input aria-label="Search traces" className="input search-input" onChange={(event) => setQuery(event.target.value)} placeholder="Search trace ID, endpoint, or service" value={query} />
            </label>
            <label>
              <span className="sr-only">Filter by service</span>
              <select className="select" onChange={(event) => setService(event.target.value)} value={service}>
                <option value="all">All services</option>
                {(data?.services ?? []).map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <span style={{ marginLeft: "auto", color: "#8792a5", fontSize: 10 }}>
              {loading ? "Loading…" : `${data?.total ?? 0} traces`}
            </span>
          </div>
          {error ? (
            <div style={{ padding: 14 }}><ErrorState message={error} onRetry={() => setRetry((value) => value + 1)} /></div>
          ) : loading && !data ? (
            <div style={{ padding: 14 }}><div className="skeleton" style={{ height: 190 }} /></div>
          ) : !data?.items.length ? (
            <EmptyState title="No traces found" description="Try another service, time range, or search term." />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead><tr><th>Trace</th><th>Started</th><th>Root operation</th><th>Service</th><th>Duration</th><th>Spans</th><th>Status</th></tr></thead>
                <tbody>
                  {data.items.map((trace) => (
                    <tr key={trace.id}>
                      <td><Link className="traces-main-link mono" href={`/apm/traces/${trace.id}`}>{trace.id}</Link></td>
                      <td>{new Date(trace.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</td>
                      <td>{trace.operation}</td>
                      <td>{trace.service}</td>
                      <td className="mono">{trace.durationMs.toLocaleString()} ms</td>
                      <td>{trace.spans}</td>
                      <td><StatusPill status={trace.status === "error" ? "error" : "ok"}>{trace.status === "error" ? "Error" : "OK"}</StatusPill></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
