import { connectDB } from "@/lib/db";
import { handleApiError, json, readJson, validationError } from "@/lib/api";
import { createMonitor, listMonitors } from "@/lib/monitorService";
import { monitorCreateSchema } from "@/lib/schemas";

export async function GET() {
  try {
    await connectDB();
    return json({ monitors: await listMonitors() });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const parsed = monitorCreateSchema.safeParse(await readJson(request));
    if (!parsed.success) return validationError(parsed.error);
    await connectDB();
    return json({ monitor: await createMonitor(parsed.data) }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
