import mongoose from "mongoose";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/datadog_ref";
const now = new Date();
const widgets = [
  { key: "traffic", visible: true },
  { key: "latency", visible: true },
  { key: "error-rate", visible: true },
  { key: "top-services", visible: true },
];
const monitors = [
  {
    seedKey: "seed-checkout-error-budget",
    name: "Checkout error budget",
    query: "service:checkout-api error_rate",
    metricKey: "error-rate",
    operator: "above",
    threshold: 1.5,
    enabled: true,
  },
  {
    seedKey: "seed-api-p95-latency",
    name: "API latency — P95",
    query: "env:production p95:latency",
    metricKey: "p95-latency",
    operator: "above",
    threshold: 350,
    enabled: true,
  },
  {
    seedKey: "seed-worker-queue-backlog",
    name: "Worker queue backlog",
    query: "service:payments-worker queue_lag",
    metricKey: "queue-lag",
    operator: "above",
    threshold: 30,
    enabled: true,
  },
  {
    seedKey: "seed-compute-headroom",
    name: "Compute headroom",
    query: "env:production avg:cpu.utilization",
    metricKey: "cpu",
    operator: "above",
    threshold: 80,
    enabled: false,
  },
];

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection.db;
  if (!db) throw new Error("MongoDB connection did not expose a database");
  await db.collection("dashboards").updateOne(
    { slug: "overview" },
    {
      $setOnInsert: {
        slug: "overview",
        name: "Service overview",
        widgets,
        createdAt: now,
        updatedAt: now,
      },
    },
    { upsert: true },
  );
  for (const monitor of monitors) {
    await db.collection("monitors").updateOne(
      { seedKey: monitor.seedKey },
      {
        $setOnInsert: {
          ...monitor,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
  }
  console.log(`Seeded overview and ${monitors.length} monitors with idempotent upserts in ${db.databaseName}.`);
} catch (error) {
  console.error("Seed failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
