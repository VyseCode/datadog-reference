import { handleApiError, json, validationError } from "@/lib/api";
import { getTraces } from "@/lib/telemetry";
import { traceQuerySchema } from "@/lib/schemas";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const parsed = traceQuerySchema.safeParse({
      q: params.get("q") ?? "",
      service: params.get("service") ?? "all",
      range: params.get("range") ?? "1h",
    });
    if (!parsed.success) return validationError(parsed.error);
    return json({ ...getTraces(parsed.data), demo: true });
  } catch (error) {
    return handleApiError(error);
  }
}
