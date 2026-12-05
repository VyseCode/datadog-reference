import { model, models, Schema, type Model, type Types } from "mongoose";

export const WIDGET_KEYS = [
  "traffic",
  "latency",
  "error-rate",
  "top-services",
] as const;
export type WidgetKey = (typeof WIDGET_KEYS)[number];

export interface IDashboard {
  _id: Types.ObjectId;
  slug: string;
  name: string;
  widgets: { key: WidgetKey; visible: boolean }[];
  updatedAt: Date;
}

const dashboardSchema = new Schema<IDashboard>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    widgets: {
      type: [
        new Schema(
          {
            key: { type: String, enum: WIDGET_KEYS, required: true },
            visible: { type: Boolean, default: true },
          },
          { _id: false },
        ),
      ],
      required: true,
    },
  },
  { timestamps: true },
);

export const Dashboard: Model<IDashboard> =
  (models.Dashboard as Model<IDashboard>) ||
  model<IDashboard>("Dashboard", dashboardSchema);
