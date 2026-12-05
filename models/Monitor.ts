import { model, models, Schema, type Model, type Types } from "mongoose";

export const METRIC_KEYS = ["error-rate", "p95-latency", "queue-lag", "cpu"] as const;
export type MetricKey = (typeof METRIC_KEYS)[number];
export type MonitorOperator = "above" | "below";

export interface IMonitor {
  _id: Types.ObjectId;
  seedKey?: string;
  name: string;
  query: string;
  metricKey: MetricKey;
  operator: MonitorOperator;
  threshold: number;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const monitorSchema = new Schema<IMonitor>(
  {
    seedKey: { type: String, unique: true, sparse: true, immutable: true },
    name: { type: String, required: true, trim: true, minlength: 3, maxlength: 90 },
    query: { type: String, required: true, trim: true, maxlength: 160 },
    metricKey: { type: String, enum: METRIC_KEYS, required: true, index: true },
    operator: { type: String, enum: ["above", "below"], required: true },
    threshold: { type: Number, required: true, min: 0 },
    enabled: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

monitorSchema.index({ enabled: 1, updatedAt: -1 });

export const Monitor: Model<IMonitor> =
  (models.Monitor as Model<IMonitor>) || model<IMonitor>("Monitor", monitorSchema);
