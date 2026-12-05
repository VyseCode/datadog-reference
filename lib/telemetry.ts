import type { MetricKey } from "@/models/Monitor";

export type TimeRange = "15m" | "1h" | "6h" | "24h";
export type LogLevel = "info" | "warn" | "error";

export type LogRecord = {
  id: string;
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
  host: string;
  traceId: string;
};

export type TraceRecord = {
  id: string;
  timestamp: string;
  service: string;
  operation: string;
  durationMs: number;
  status: "ok" | "error";
  spans: number;
  endpoint: string;
  userId: string;
};

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const logSeeds: Omit<LogRecord, "timestamp">[] = [
  { id: "log-001", level: "error", service: "checkout-api", message: "Payment authorization timed out after 3000ms", host: "checkout-7f8d", traceId: "trace-001" },
  { id: "log-002", level: "warn", service: "checkout-api", message: "Retrying payment provider request (attempt 2/3)", host: "checkout-7f8d", traceId: "trace-001" },
  { id: "log-003", level: "info", service: "web-frontend", message: "GET /products/sku-482 completed", host: "web-66b9", traceId: "trace-004" },
  { id: "log-004", level: "info", service: "catalog-api", message: "Cache hit for catalog item sku-482", host: "catalog-2a31", traceId: "trace-004" },
  { id: "log-005", level: "error", service: "payments-worker", message: "Provider returned HTTP 502; message moved to retry queue", host: "worker-91c2", traceId: "trace-006" },
  { id: "log-006", level: "warn", service: "search-api", message: "Search query exceeded 800ms latency budget", host: "search-0bc4", traceId: "trace-007" },
  { id: "log-007", level: "info", service: "auth-service", message: "Session refreshed successfully", host: "auth-341a", traceId: "trace-008" },
  { id: "log-008", level: "info", service: "checkout-api", message: "Cart validated with 3 line items", host: "checkout-4e20", traceId: "trace-009" },
  { id: "log-009", level: "error", service: "inventory-api", message: "Upstream inventory connection reset by peer", host: "inventory-382c", traceId: "trace-010" },
  { id: "log-010", level: "warn", service: "web-frontend", message: "Client-side render took 1240ms", host: "web-66b9", traceId: "trace-011" },
  { id: "log-011", level: "info", service: "notifications", message: "Email delivery accepted by provider", host: "notify-a7c2", traceId: "trace-012" },
  { id: "log-012", level: "info", service: "catalog-api", message: "GET /v2/categories completed in 42ms", host: "catalog-2a31", traceId: "trace-002" },
  { id: "log-013", level: "warn", service: "payments-worker", message: "Queue depth is above the 5 minute baseline", host: "worker-91c2", traceId: "trace-006" },
  { id: "log-014", level: "info", service: "auth-service", message: "OAuth token validation completed", host: "auth-341a", traceId: "trace-003" },
  { id: "log-015", level: "error", service: "checkout-api", message: "Failed to commit order transaction", host: "checkout-7f8d", traceId: "trace-001" },
  { id: "log-016", level: "info", service: "search-api", message: "Returned 18 results for query \"wireless\"", host: "search-0bc4", traceId: "trace-005" },
  { id: "log-017", level: "info", service: "inventory-api", message: "Stock reservation created", host: "inventory-382c", traceId: "trace-009" },
  { id: "log-018", level: "warn", service: "catalog-api", message: "Database pool utilization reached 78%", host: "catalog-2a31", traceId: "trace-010" },
  { id: "log-019", level: "info", service: "web-frontend", message: "POST /api/cart completed", host: "web-921d", traceId: "trace-009" },
  { id: "log-020", level: "error", service: "search-api", message: "Failed to refresh one search shard", host: "search-0bc4", traceId: "trace-007" },
  { id: "log-021", level: "info", service: "payments-worker", message: "Reconciled 24 payment events", host: "worker-91c2", traceId: "trace-002" },
  { id: "log-022", level: "info", service: "notifications", message: "Push notification queued", host: "notify-a7c2", traceId: "trace-008" },
  { id: "log-023", level: "warn", service: "inventory-api", message: "Replica lag is 1.8 seconds", host: "inventory-382c", traceId: "trace-010" },
  { id: "log-024", level: "info", service: "checkout-api", message: "Order ORD-20481 created", host: "checkout-4e20", traceId: "trace-012" },
];

const traceSeeds: Omit<TraceRecord, "timestamp">[] = [
  { id: "trace-001", service: "checkout-api", operation: "POST /v1/checkout", durationMs: 1842, status: "error", spans: 18, endpoint: "/v1/checkout", userId: "usr_8f31" },
  { id: "trace-002", service: "catalog-api", operation: "GET /v2/categories", durationMs: 87, status: "ok", spans: 7, endpoint: "/v2/categories", userId: "usr_202a" },
  { id: "trace-003", service: "auth-service", operation: "POST /oauth/token", durationMs: 123, status: "ok", spans: 5, endpoint: "/oauth/token", userId: "usr_8f31" },
  { id: "trace-004", service: "web-frontend", operation: "GET /products/sku-482", durationMs: 246, status: "ok", spans: 11, endpoint: "/products/sku-482", userId: "usr_4b10" },
  { id: "trace-005", service: "search-api", operation: "GET /v1/search", durationMs: 916, status: "ok", spans: 9, endpoint: "/v1/search", userId: "usr_202a" },
  { id: "trace-006", service: "payments-worker", operation: "POST /jobs/authorize", durationMs: 2280, status: "error", spans: 14, endpoint: "/jobs/authorize", userId: "usr_1c09" },
  { id: "trace-007", service: "search-api", operation: "GET /v1/search", durationMs: 1132, status: "error", spans: 12, endpoint: "/v1/search", userId: "usr_5d3b" },
  { id: "trace-008", service: "notifications", operation: "POST /v1/deliver", durationMs: 208, status: "ok", spans: 6, endpoint: "/v1/deliver", userId: "usr_6a11" },
  { id: "trace-009", service: "checkout-api", operation: "POST /v1/cart/validate", durationMs: 324, status: "ok", spans: 8, endpoint: "/v1/cart/validate", userId: "usr_2cd4" },
  { id: "trace-010", service: "inventory-api", operation: "GET /v1/stock/reserve", durationMs: 1488, status: "error", spans: 10, endpoint: "/v1/stock/reserve", userId: "usr_8f31" },
  { id: "trace-011", service: "web-frontend", operation: "GET /account/orders", durationMs: 608, status: "ok", spans: 13, endpoint: "/account/orders", userId: "usr_4b10" },
  { id: "trace-012", service: "notifications", operation: "POST /v1/email", durationMs: 173, status: "ok", spans: 5, endpoint: "/v1/email", userId: "usr_1c09" },
];

const traceOffsets = [2, 5, 9, 14, 18, 24, 31, 39, 48, 59, 73, 88];
export const demoTraces: TraceRecord[] = traceSeeds.map((trace, index) => ({
  ...trace,
  timestamp: minutesAgo(traceOffsets[index]),
}));

export const demoLogs: LogRecord[] = logSeeds.map((log, index) => ({
  ...log,
  timestamp: minutesAgo(index * 3 + 1),
}));

const rangeMinutes: Record<TimeRange, number> = {
  "15m": 15,
  "1h": 60,
  "6h": 360,
  "24h": 1440,
};

export function getLogs(filters: {
  q: string;
  service: string;
  level: "all" | LogLevel;
  range: TimeRange;
}) {
  const cutoff = Date.now() - rangeMinutes[filters.range] * 60_000;
  const needle = filters.q.toLocaleLowerCase();
  const items = demoLogs.filter((log) => {
    const matchesText =
      !needle ||
      `${log.message} ${log.service} ${log.host} ${log.traceId}`
        .toLocaleLowerCase()
        .includes(needle);
    return (
      Date.parse(log.timestamp) >= cutoff &&
      matchesText &&
      (filters.service === "all" || log.service === filters.service) &&
      (filters.level === "all" || log.level === filters.level)
    );
  });
  return { items, total: items.length, services: getServices() };
}

export function getTraces(filters: {
  q: string;
  service: string;
  range: TimeRange;
}) {
  const cutoff = Date.now() - rangeMinutes[filters.range] * 60_000;
  const needle = filters.q.toLocaleLowerCase();
  const items = demoTraces.filter((trace) => {
    const matchesText =
      !needle ||
      `${trace.id} ${trace.operation} ${trace.service} ${trace.endpoint}`
        .toLocaleLowerCase()
        .includes(needle);
    return (
      Date.parse(trace.timestamp) >= cutoff &&
      matchesText &&
      (filters.service === "all" || trace.service === filters.service)
    );
  });
  return { items, total: items.length, services: getServices() };
}

export function getTraceById(id: string) {
  const trace = demoTraces.find((item) => item.id === id);
  if (!trace) return null;
  return {
    ...trace,
    spans: [
      { service: trace.service, name: trace.operation, durationMs: Math.round(trace.durationMs * 0.22), depth: 0, status: trace.status },
      { service: "auth-service", name: "validate.session", durationMs: 34, depth: 1, status: "ok" },
      { service: "catalog-api", name: "load.product", durationMs: Math.round(trace.durationMs * 0.17), depth: 1, status: "ok" },
      { service: "payments-worker", name: "provider.authorize", durationMs: Math.round(trace.durationMs * 0.48), depth: 1, status: trace.status === "error" ? "error" : "ok" },
      { service: "inventory-api", name: "reserve.stock", durationMs: 61, depth: 2, status: "ok" },
    ],
  };
}

export function getServices() {
  return Array.from(new Set(demoLogs.map((item) => item.service))).sort();
}

const metricSeries: Record<MetricKey, number[]> = {
  "error-rate": [1.4, 1.2, 1.8, 1.5, 2.2, 1.6, 2.1, 3.8, 2.7, 1.9, 1.6, 1.8],
  "p95-latency": [218, 204, 232, 241, 228, 276, 248, 312, 286, 263, 254, 246],
  "queue-lag": [12, 14, 13, 18, 21, 19, 28, 36, 31, 24, 22, 18],
  cpu: [42, 44, 43, 48, 51, 49, 56, 61, 58, 52, 50, 48],
};

function sampleLabels(range: TimeRange, count: number) {
  const end = Date.now();
  const minutes = rangeMinutes[range];
  return Array.from({ length: count }, (_, index) => {
    const elapsed = (minutes * (count - index - 1)) / Math.max(1, count - 1);
    return new Date(end - elapsed * 60_000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  });
}

export function getMetricSeries(key: MetricKey, range: TimeRange) {
  const values = metricSeries[key];
  const scale = range === "15m" ? 0.7 : range === "6h" ? 1.15 : range === "24h" ? 1.28 : 1;
  const labels = sampleLabels(range, values.length);
  return values.map((value, index) => ({
    label: labels[index],
    value: Math.round(value * scale * 10) / 10,
  }));
}

export function getRequestSeries(range: TimeRange) {
  const values = [820, 860, 850, 940, 910, 1020, 980, 1130, 1080, 990, 1040, 1085];
  const scale = range === "15m" ? 0.27 : range === "6h" ? 5.8 : range === "24h" ? 23 : 1;
  const labels = sampleLabels(range, values.length);
  return values.map((value, index) => ({
    label: labels[index],
    value: Math.round(value * scale),
  }));
}

export function getDashboardSummary(range: TimeRange) {
  const requests = { "15m": 3312, "1h": 12840, "6h": 74280, "24h": 295320 };
  return {
    requests: requests[range],
    errorRate: 1.8,
    p95Latency: 246,
    services: 8,
  };
}

export function getMetricValue(key: MetricKey) {
  return metricSeries[key][metricSeries[key].length - 1];
}

export function getMetricMeta(key: MetricKey) {
  const meta: Record<MetricKey, { label: string; unit: string }> = {
    "error-rate": { label: "Error rate", unit: "%" },
    "p95-latency": { label: "P95 latency", unit: "ms" },
    "queue-lag": { label: "Queue lag", unit: "s" },
    cpu: { label: "CPU utilization", unit: "%" },
  };
  return meta[key];
}
