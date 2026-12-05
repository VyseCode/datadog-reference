"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DemoNote, EmptyState, ErrorState, PageHeading, RangeSelect, type Range } from "@/components/ui";
import type { LogRecord, LogLevel } from "@/lib/telemetry";

type LogsResponse = { items: LogRecord[]; total: number; services: string[] };

export function LogsView() {
  const [query, setQuery] = useState("");
  const [service, setService] = useState("all");
  const [level, setLevel] = useState<"all" | LogLevel>("all");
  const [range, setRange] = useState<Range>("1h");
  const [data, setData] = useState<LogsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ q: query, service, level, range });
        const response = await fetch(`/api/logs?${params}`);
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Could not load logs");
        if (active) setData(body);
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load logs");
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, service, level, range, retry]);

  return (
    <>
      <PageHeading
        eyebrow="Observability / Explore"
        title="Logs"
        description="Search, filter, and follow events across your application services."
      />
      <div style={{ display: "grid", gap: 13 }}>
        <DemoNote>Sample log events are generated locally for this demo. Searches and facets run against this seeded dataset.</DemoNote>
        <section className="panel">
          <div className="toolbar">
            <label className="search-wrap" style={{ flex: "1 1 270px" }}>
              <span aria-hidden="true" className="search-glyph">⌕</span>
              <input
                aria-label="Search logs"
                className="input search-input"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search message, service, host, or trace ID"
                value={query}
              />
            </label>
            <label>
              <span className="sr-only">Filter by service</span>
              <select className="select" onChange={(event) => setService(event.target.value)} value={service}>
                <option value="all">All services</option>
                {(data?.services ?? []).map((name) => <option key={name} value={name}>{name}</option>)}
              </select>
            </label>
            <RangeSelect value={range} onChange={setRange} />
            <span style={{ marginLeft: "auto", color: "#8792a5", fontSize: 10 }}>
              {loading ? "Searching…" : `${data?.total ?? 0} events`}
            </span>
          </div>
          <div className="facet-bar" aria-label="Filter by severity">
            {(["all", "error", "warn", "info"] as const).map((item) => (
              <button
                aria-pressed={level === item}
                className={`facet-chip ${level === item ? "selected" : ""}`}
                key={item}
                onClick={() => setLevel(item)}
              >
                {item === "all" ? "All levels" : item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
          {error ? (
            <div style={{ padding: 14 }}><ErrorState message={error} onRetry={() => setRetry((value) => value + 1)} /></div>
          ) : loading && !data ? (
            <div style={{ padding: 14 }}><div className="skeleton" style={{ height: 190 }} /></div>
          ) : !data?.items.length ? (
            <EmptyState title="No matching logs" description="Try a broader time range or remove one of your filters." />
          ) : (
            <div className="table-wrap">
              <table className="data-table logs-table">
                <thead>
                  <tr><th>Timestamp</th><th>Level</th><th>Service</th><th>Message</th><th>Host</th><th>Trace</th></tr>
                </thead>
                <tbody>
                  {data.items.map((log) => (
                    <tr key={log.id}>
                      <td>{new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</td>
                      <td><span className={`level ${log.level}`}>{log.level}</span></td>
                      <td>{log.service}</td>
                      <td title={log.message}>{log.message}</td>
                      <td className="mono">{log.host}</td>
                      <td><Link className="text-link mono" href={`/apm/traces/${log.traceId}`}>{log.traceId.slice(-5)} ↗</Link></td>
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
