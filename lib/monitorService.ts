import { Monitor, type IMonitor, type MetricKey } from "@/models/Monitor";
import { getMetricMeta, getMetricValue } from "@/lib/telemetry";

export type MonitorStatus = "alert" | "ok" | "paused";

function toMonitorDTO(monitor: IMonitor) {
  const currentValue = getMetricValue(monitor.metricKey as MetricKey);
  const triggered =
    monitor.operator === "above"
      ? currentValue > monitor.threshold
      : currentValue < monitor.threshold;
  const status: MonitorStatus = !monitor.enabled
    ? "paused"
    : triggered
      ? "alert"
      : "ok";
  return {
    id: monitor._id.toString(),
    name: monitor.name,
    query: monitor.query,
    metricKey: monitor.metricKey,
    metricLabel: getMetricMeta(monitor.metricKey).label,
    unit: getMetricMeta(monitor.metricKey).unit,
    operator: monitor.operator,
    threshold: monitor.threshold,
    currentValue,
    enabled: monitor.enabled,
    status,
    updatedAt: monitor.updatedAt.toISOString(),
  };
}

export async function listMonitors() {
  const docs = await Monitor.find({}).sort({ createdAt: -1 }).lean();
  return docs.map((doc) => toMonitorDTO(doc as unknown as IMonitor));
}

export async function createMonitor(input: {
  name: string;
  query: string;
  metricKey: MetricKey;
  operator: "above" | "below";
  threshold: number;
  enabled: boolean;
}) {
  const doc = await Monitor.create(input);
  return toMonitorDTO(doc);
}

export async function updateMonitor(
  id: string,
  input: Partial<{
    name: string;
    query: string;
    metricKey: MetricKey;
    operator: "above" | "below";
    threshold: number;
    enabled: boolean;
  }>,
) {
  const doc = await Monitor.findByIdAndUpdate(
    id,
    { $set: input },
    { returnDocument: "after", runValidators: true },
  );
  return doc ? toMonitorDTO(doc) : null;
}

export const seedMonitors = [
  {
    name: "Checkout error budget",
    query: "service:checkout-api error_rate",
    metricKey: "error-rate" as const,
    operator: "above" as const,
    threshold: 1.5,
    enabled: true,
  },
  {
    name: "API latency — P95",
    query: "env:production p95:latency",
    metricKey: "p95-latency" as const,
    operator: "above" as const,
    threshold: 350,
    enabled: true,
  },
  {
    name: "Worker queue backlog",
    query: "service:payments-worker queue_lag",
    metricKey: "queue-lag" as const,
    operator: "above" as const,
    threshold: 30,
    enabled: true,
  },
  {
    name: "Compute headroom",
    query: "env:production avg:cpu.utilization",
    metricKey: "cpu" as const,
    operator: "above" as const,
    threshold: 80,
    enabled: false,
  },
];
