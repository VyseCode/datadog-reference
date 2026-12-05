"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DemoNote, EmptyState, ErrorState, PageHeading, StatusPill } from "@/components/ui";
import type { MetricKey } from "@/models/Monitor";

type MonitorItem = {
  id: string;
  name: string;
  query: string;
  metricKey: MetricKey;
  metricLabel: string;
  unit: string;
  operator: "above" | "below";
  threshold: number;
  currentValue: number;
  enabled: boolean;
  status: "alert" | "ok" | "paused";
};

type MonitorForm = {
  name: string;
  query: string;
  metricKey: MetricKey;
  operator: "above" | "below";
  threshold: string;
  enabled: boolean;
};

const emptyForm: MonitorForm = {
  name: "",
  query: "service:checkout-api error_rate",
  metricKey: "error-rate",
  operator: "above",
  threshold: "2",
  enabled: true,
};

const metricChoices: { key: MetricKey; label: string }[] = [
  { key: "error-rate", label: "Error rate (%)" },
  { key: "p95-latency", label: "P95 latency (ms)" },
  { key: "queue-lag", label: "Queue lag (s)" },
  { key: "cpu", label: "CPU utilization (%)" },
];

export function MonitorsView() {
  const [monitors, setMonitors] = useState<MonitorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MonitorItem | null>(null);
  const [form, setForm] = useState<MonitorForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [pendingId, setPendingId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/monitors");
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not load monitors");
      setMonitors(body.monitors);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load monitors");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load, retry]);

  const counts = useMemo(
    () => ({
      alert: monitors.filter((monitor) => monitor.status === "alert").length,
      ok: monitors.filter((monitor) => monitor.status === "ok").length,
      paused: monitors.filter((monitor) => monitor.status === "paused").length,
    }),
    [monitors],
  );

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setModalOpen(true);
  }

  function openEdit(monitor: MonitorItem) {
    setEditing(monitor);
    setForm({
      name: monitor.name,
      query: monitor.query,
      metricKey: monitor.metricKey,
      operator: monitor.operator,
      threshold: String(monitor.threshold),
      enabled: monitor.enabled,
    });
    setFormError("");
    setModalOpen(true);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    const body = {
      name: form.name,
      query: form.query,
      metricKey: form.metricKey,
      operator: form.operator,
      threshold: Number(form.threshold),
      enabled: form.enabled,
    };
    try {
      const response = await fetch(editing ? `/api/monitors/${editing.id}` : "/api/monitors", {
        method: editing ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save monitor");
      setModalOpen(false);
      await load();
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : "Could not save monitor");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(monitor: MonitorItem) {
    setPendingId(monitor.id);
    setError("");
    try {
      const response = await fetch(`/api/monitors/${monitor.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled: !monitor.enabled }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not update monitor");
      setMonitors((current) => current.map((item) => item.id === monitor.id ? body.monitor : item));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update monitor");
    } finally {
      setPendingId("");
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="Reliability / Alerting"
        title="Monitors"
        description="Define thresholds and keep an eye on the signals that matter."
        actions={<button className="button button-primary" onClick={openCreate}>＋ New monitor</button>}
      />
      <div style={{ display: "grid", gap: 13 }}>
        <DemoNote>
          Monitor status is computed from fixed sample telemetry, not a live alerting system. Changes are saved to your local MongoDB.
        </DemoNote>
        <div className="trace-summary" style={{ margin: "2px 0 0" }}>
          {[
            { label: "Triggered", value: loading ? "…" : counts.alert.toString(), color: "#d2534e" },
            { label: "Healthy", value: loading ? "…" : counts.ok.toString(), color: "#258c62" },
            { label: "Paused", value: loading ? "…" : counts.paused.toString(), color: "#7d899b" },
            { label: "Total monitors", value: loading ? "…" : monitors.length.toString(), color: "#34435c" },
          ].map((item) => (
            <div className="panel summary-tile" key={item.label}>
              <div className="summary-label">{item.label}</div>
              <div className="summary-value" style={{ color: item.color }}>{item.value}</div>
            </div>
          ))}
        </div>
        {error && <ErrorState message={error} onRetry={() => setRetry((value) => value + 1)} />}
        {loading && !monitors.length ? (
          <div className="panel" style={{ padding: 18 }}><div className="skeleton" style={{ height: 190 }} /></div>
        ) : !monitors.length ? (
          <div className="panel">
            <EmptyState title="No monitors yet" description="Create a monitor to watch a metric threshold in your local sample environment." />
          </div>
        ) : (
          <div style={{ display: "grid", gap: 9 }}>
            {monitors.map((monitor) => {
              const status = monitor.status === "alert" ? "error" : monitor.status === "ok" ? "ok" : "muted";
              const relation = monitor.operator === "above" ? ">" : "<";
              return (
                <article className="panel monitor-card" key={monitor.id}>
                  <div>
                    <div className="monitor-name">{monitor.name}</div>
                    <div className="monitor-query">{monitor.query}</div>
                  </div>
                  <div>
                    <div className="monitor-value">{monitor.metricLabel} <small>({monitor.unit})</small></div>
                    <div className="monitor-query">
                      {monitor.currentValue} {relation} {monitor.threshold} {monitor.unit}
                    </div>
                  </div>
                  <div><StatusPill status={status}>{monitor.status === "alert" ? "Triggered" : monitor.status === "ok" ? "Healthy" : "Paused"}</StatusPill></div>
                  <div className="monitor-actions">
                    <button className="button" onClick={() => openEdit(monitor)}>Edit</button>
                    <button className="button" disabled={pendingId === monitor.id} onClick={() => void toggle(monitor)}>
                      {pendingId === monitor.id ? "Updating…" : monitor.enabled ? "Disable" : "Enable"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !saving) setModalOpen(false);
        }}>
          <section aria-labelledby="monitor-form-title" aria-modal="true" className="modal" role="dialog">
            <div className="modal-header">
              <div className="modal-title" id="monitor-form-title">{editing ? "Edit monitor" : "Create monitor"}</div>
              <button aria-label="Close dialog" className="button button-quiet" disabled={saving} onClick={() => setModalOpen(false)}>×</button>
            </div>
            <form className="modal-form" onSubmit={(event) => void submit(event)}>
              <label>
                <span className="field-label">Monitor name</span>
                <input className="input field-control" maxLength={90} minLength={3} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Checkout error budget" required value={form.name} />
              </label>
              <label>
                <span className="field-label">Query</span>
                <input className="input field-control" maxLength={160} minLength={2} onChange={(event) => setForm({ ...form, query: event.target.value })} placeholder="service:checkout-api error_rate" required value={form.query} />
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <label>
                  <span className="field-label">Metric</span>
                  <select className="select field-control" onChange={(event) => setForm({ ...form, metricKey: event.target.value as MetricKey })} value={form.metricKey}>
                    {metricChoices.map((choice) => <option key={choice.key} value={choice.key}>{choice.label}</option>)}
                  </select>
                </label>
                <label>
                  <span className="field-label">Alert when value is</span>
                  <select className="select field-control" onChange={(event) => setForm({ ...form, operator: event.target.value as "above" | "below" })} value={form.operator}>
                    <option value="above">Above threshold</option>
                    <option value="below">Below threshold</option>
                  </select>
                </label>
              </div>
              <label>
                <span className="field-label">Threshold</span>
                <input className="input field-control" max="100000" min="0" onChange={(event) => setForm({ ...form, threshold: event.target.value })} required step="any" type="number" value={form.threshold} />
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8, color: "#68758a", fontSize: 11 }}>
                <input checked={form.enabled} onChange={(event) => setForm({ ...form, enabled: event.target.checked })} type="checkbox" />
                Enable this monitor after saving
              </label>
              {formError && <div className="error-banner" role="alert">{formError}</div>}
              <div className="modal-footer">
                <button className="button" disabled={saving} onClick={() => setModalOpen(false)} type="button">Cancel</button>
                <button className="button button-primary" disabled={saving} type="submit">{saving ? "Saving…" : editing ? "Save changes" : "Create monitor"}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
