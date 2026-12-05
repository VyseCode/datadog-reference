import { z } from "zod";
import { WIDGET_KEYS } from "@/models/Dashboard";
import { METRIC_KEYS } from "@/models/Monitor";

const widgetSchema = z.object({
  key: z.enum(WIDGET_KEYS),
  visible: z.boolean(),
});

export const dashboardUpdateSchema = z.object({
  widgets: z
    .array(widgetSchema)
    .length(WIDGET_KEYS.length)
    .refine(
      (widgets) => new Set(widgets.map((widget) => widget.key)).size === WIDGET_KEYS.length,
      "Each dashboard widget must appear exactly once",
    ),
});

export const monitorCreateSchema = z.object({
  name: z.string().trim().min(3).max(90),
  query: z.string().trim().min(2).max(160),
  metricKey: z.enum(METRIC_KEYS),
  operator: z.enum(["above", "below"]),
  threshold: z.number().finite().min(0).max(100000),
  enabled: z.boolean().optional().default(true),
});

export const monitorUpdateSchema = monitorCreateSchema.partial();

export const logQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  service: z.string().trim().max(60).optional().default("all"),
  level: z.enum(["all", "info", "warn", "error"]).optional().default("all"),
  range: z.enum(["15m", "1h", "6h", "24h"]).optional().default("1h"),
});

export const traceQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  service: z.string().trim().max(60).optional().default("all"),
  range: z.enum(["15m", "1h", "6h", "24h"]).optional().default("1h"),
});
