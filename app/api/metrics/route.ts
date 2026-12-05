import { z } from "zod";
import { handleApiError, json, validationError } from "@/lib/api";
import {
  getDashboardSummary,
  getMetricMeta,
  getMetricSeries,
  getRequestSeries,
} from "@/lib/telemetry";
import { METRIC_KEYS, type MetricKey } from "@/models/Monitor";

const querySchema = z.object({
  range: z.enum(["15m", "1h", "6h", "24h"]).default("1h"),
});

export async function GET(request: Request) {
  try {
    const parsed = querySchema.safeParse({
      range: new URL(request.url).searchParams.get("range") ?? "1h",
    });
    if (!parsed.success) return validationError(parsed.error);
    const metrics = METRIC_KEYS.map((key) => ({
      key,
      ...getMetricMeta(key),
      points: getMetricSeries(key as MetricKey, parsed.data.range),
    }));
    return json({
      metrics,
      summary: getDashboardSummary(parsed.data.range),
      requestSeries: getRequestSeries(parsed.data.range),
      demo: true,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
