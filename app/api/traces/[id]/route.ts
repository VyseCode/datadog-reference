import { apiError, handleApiError, json } from "@/lib/api";
import { getTraceById } from "@/lib/telemetry";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/traces/[id]">,
) {
  try {
    const { id } = await context.params;
    const trace = getTraceById(id);
    if (!trace) return apiError("Trace not found", 404);
    return json({ trace, demo: true });
  } catch (error) {
    return handleApiError(error);
  }
}
