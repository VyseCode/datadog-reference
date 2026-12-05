"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MetricChart, type ChartPoint } from "@/components/MetricChart";
import {
  DemoNote,
  EmptyState,
  ErrorState,
  PageHeading,
  Panel,
  RangeSelect,
  type Range,
} from "@/components/ui";
import type { LogRecord } from "@/lib/telemetry";
import type { WidgetKey } from "@/models/Dashboard";

type Widget = { key: WidgetKey; visible: boolean };
type DashboardData = { name: string; widgets: Widget[] };
type MetricsData = {
  summary: { requests: number; errorRate: number; p95Latency: number; services: number };
  metrics: { key: string; label: string; unit: string; points: ChartPoint[] }[];
  requestSeries: ChartPoint[];
};

const widgetNames: Record<WidgetKey, string> = {
  traffic: "Request volume",
  latency: "P95 latency",
  "error-rate": "Error rate",
  "top-services": "Service health",
};

const fallbackServices = [
  { name: "checkout-api", requests: "3.2k req/min", health: "healthy" },
  { name: "web-frontend", requests: "2.8k req/min", health: "healthy" },
  { name: "catalog-api", requests: "1.9k req/min", health: "healthy" },
  { name: "payments-worker", requests: "840 req/min", health: "attention" },
];

export function DashboardView() {
  const [range, setRange] = useState<Range>("1h");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [logs, setLogs] = useState<LogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [dashboardResponse, metricsResponse, logsResponse] = await Promise.all([
        fetch("/api/dashboards"),
        fetch(`/api/metrics?range=${range}`),
        fetch("/api/logs?range=1h"),
      ]);
      const [dashboardBody, metricsBody, logsBody] = await Promise.all([
        dashboardResponse.json(),
        metricsResponse.json(),
        logsResponse.json(),
      ]);
      if (!dashboardResponse.ok) throw new Error(dashboardBody.error ?? "Could not load dashboard");
      if (!metricsResponse.ok) throw new Error(metricsBody.error ?? "Could not load metrics");
      if (!logsResponse.ok) throw new Error(logsBody.error ?? "Could not load recent activity");
      setDashboard(dashboardBody.dashboard);
      setMetrics(metricsBody);
      setLogs(logsBody.items);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load the dashboard");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const orderedWidgets = dashboard?.widgets ?? [];
  const metricsByKey = useMemo(
    () => Object.fromEntries((metrics?.metrics ?? []).map((metric) => [metric.key, metric])),
    [metrics],
  );

  function reorder(index: number, direction: -1 | 1) {
    if (!dashboard) return;
    const target = index + direction;
    if (target < 0 || target >= dashboard.widgets.length) return;
    const widgets = [...dashboard.widgets];
    [widgets[index], widgets[target]] = [widgets[target], widgets[index]];
    setDashboard({ ...dashboard, widgets });
  }

  function toggleWidget(key: WidgetKey) {
    if (!dashboard) return;
    setDashboard({
      ...dashboard,
      widgets: dashboard.widgets.map((widget) =>
        widget.key === key ? { ...widget, visible: !widget.visible } : widget,
      ),
    });
  }

  async function saveLayout() {
    if (!dashboard) return;
    setSaving(true);
    setSaveError("");
    try {
      const response = await fetch("/api/dashboards", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ widgets: dashboard.widgets }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not save dashboard layout");
      setDashboard(body.dashboard);
      setEditing(false);
    } catch (reason) {
      setSaveError(reason instanceof Error ? reason.message : "Could not save dashboard layout");
    } finally {
      setSaving(false);
    }
  }

  const visibleWidgets = orderedWidgets.filter((widget) => widget.visible);

  return (
    <>
      <PageHeading
        eyebrow="Observability / Dashboards"
        title="Service overview"
        description="A real-time pulse check across your services, traffic, and reliability signals."
        actions={
          <>
            <RangeSelect value={range} onChange={setRange} />
            {editing ? (
              <>
                <button className="button" onClick={() => { setEditing(false); void load(); }}>Cancel</button>
                <button className="button button-primary" disabled={saving} onClick={() => void saveLayout()}>
                  {saving ? "Saving…" : "Save layout"}
                </button>
              </>
            ) : (
              <button className="button" onClick={() => setEditing(true)}>↕ Edit layout</button>
            )}
          </>
        }
      />

      <div style={{ display: "grid", gap: 14 }}>
        <DemoNote>
          All charts and events are deterministic sample telemetry stored in this app; no external account is connected.
        </DemoNote>
        {error && <ErrorState message={error} onRetry={() => void load()} />}
        {saveError && <div className="error-banner" role="alert">{saveError}</div>}

        <div className="metric-grid">
          {[
            { label: "Requests in range", value: metrics?.summary.requests.toLocaleString() ?? "—", delta: "+8.4%", positive: true },
            { label: "Error rate", value: metrics ? `${metrics.summary.errorRate}%` : "—", delta: "0.3% vs prior", positive: false },
            { label: "P95 latency", value: metrics ? `${metrics.summary.p95Latency} ms` : "—", delta: "−12 ms vs prior", positive: true },
            { label: "Active services", value: metrics?.summary.services.toString() ?? "—", delta: "All reporting", positive: true },
          ].map((item) => (
            <div className="panel metric-card" key={item.label}>
              <div className="metric-label">{item.label}</div>
              <div className="metric-value">{loading ? "…" : item.value}</div>
              <div className="metric-foot">
                <span className={item.positive ? "delta-positive" : "delta-negative"}>{item.delta}</span>
                <span>·</span><span>compared to prior period</span>
              </div>
              <div className="metric-accent" />
            </div>
          ))}
        </div>

        {editing && dashboard && (
          <div className="panel" style={{ padding: 14 }}>
            <div className="panel-title" style={{ margin: "0 0 10px 3px" }}>Arrange dashboard widgets</div>
            <div style={{ display: "grid", gap: 7 }}>
              {dashboard.widgets.map((widget, index) => (
                <div
                  key={widget.key}
                  style={{ display: "flex", minHeight: 38, alignItems: "center", gap: 8, border: "1px solid #eef0f4", borderRadius: 7, padding: "4px 8px" }}
                >
                  <span style={{ flex: 1, color: "#56637a", fontSize: 11 }}>{widgetNames[widget.key]}</span>
                  <button aria-label={`Move ${widgetNames[widget.key]} up`} className="button" disabled={index === 0} onClick={() => reorder(index, -1)}>↑</button>
                  <button aria-label={`Move ${widgetNames[widget.key]} down`} className="button" disabled={index === dashboard.widgets.length - 1} onClick={() => reorder(index, 1)}>↓</button>
                  <button className="button" onClick={() => toggleWidget(widget.key)}>
                    {widget.visible ? "Hide" : "Show"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {loading && !dashboard ? (
          <div className="panel" style={{ padding: 18 }}>
            <div className="skeleton" style={{ height: 190 }} />
          </div>
        ) : visibleWidgets.length === 0 ? (
          <div className="panel"><EmptyState title="Your dashboard is clear" description="Edit the layout and show a widget to start building your overview." /></div>
        ) : (
          <div className="dashboard-grid">
            {visibleWidgets.map((widget) => {
              const metric = metricsByKey[widget.key];
              if (widget.key === "top-services") {
                return (
                  <Panel
                    className="dashboard-card"
                    key={widget.key}
                    title="Service health"
                    subtitle="Request volume across your busiest services"
                    action={<Link className="text-link" href="/apm/traces">View traces →</Link>}
                  >
                    {fallbackServices.map((service) => (
                      <div className="service-row" key={service.name}>
                        <div>
                          <div className="service-name">{service.name}</div>
                          <div className="service-meta">{service.requests}</div>
                        </div>
                        <div className="service-health">
                          <span className={`service-health-dot ${service.health === "attention" ? "warn" : ""}`} />
                          {service.health === "attention" ? "Elevated" : "Healthy"}
                        </div>
                      </div>
                    ))}
                  </Panel>
                );
              }
              const chartPoints =
                widget.key === "traffic"
                  ? metrics?.requestSeries ?? []
                  : metric?.points ?? [];
              const title =
                widget.key === "traffic"
                  ? "Request volume"
                  : widget.key === "latency"
                    ? "P95 response time"
                    : "Error rate";
              const subtitle =
                widget.key === "traffic"
                  ? "Incoming requests over the selected time range"
                  : widget.key === "latency"
                    ? "95th percentile duration across all services"
                    : "Percentage of requests returning an error";
              return (
                <Panel
                  className="dashboard-card"
                  key={widget.key}
                  title={title}
                  subtitle={subtitle}
                  action={<span style={{ color: "#8490a4", fontSize: 10 }}>{range} window</span>}
                >
                  {chartPoints.length > 0 ? (
                    <>
                      <MetricChart
                        label={title}
                        points={chartPoints}
                        color={widget.key === "error-rate" ? "#d77b72" : "#5c78eb"}
                      />
                      <div className="chart-legend">
                        <span><i className="legend-line" />{widget.key === "traffic" ? "Requests / 5 min" : metric?.label}</span>
                        <span>Live sample</span>
                      </div>
                    </>
                  ) : <div className="skeleton" style={{ height: 180 }} />}
                </Panel>
              );
            })}
          </div>
        )}

        <Panel
          className="section-spacer"
          title="Recent activity"
          subtitle="Latest events from across your services"
          action={<Link className="text-link" href="/logs">Explore logs →</Link>}
        >
          {logs.length === 0 ? (
            <EmptyState title="No recent events" description="There are no events in this time window." />
          ) : (
            logs.slice(0, 5).map((log) => (
              <div className="activity-row" key={log.id}>
                <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                <span className={`level ${log.level}`}>{log.level}</span>
                <span>{log.service}</span>
                <span className="activity-msg">{log.message}</span>
                <Link className="text-link" href={`/apm/traces/${log.traceId}`}>Trace ↗</Link>
              </div>
            ))
          )}
        </Panel>
      </div>
    </>
  );
}
