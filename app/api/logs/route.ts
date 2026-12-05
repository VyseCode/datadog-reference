import { handleApiError, json, validationError } from "@/lib/api";
import { getLogs } from "@/lib/telemetry";
import { logQuerySchema } from "@/lib/schemas";

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const parsed = logQuerySchema.safeParse({
      q: params.get("q") ?? "",
      service: params.get("service") ?? "all",
      level: params.get("level") ?? "all",
      range: params.get("range") ?? "1h",
    });
    if (!parsed.success) return validationError(parsed.error);
    return json({ ...getLogs(parsed.data), demo: true });
  } catch (error) {
    return handleApiError(error);
  }
}
