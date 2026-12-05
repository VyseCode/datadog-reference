import { Types } from "mongoose";
import { apiError, handleApiError, json, readJson, validationError } from "@/lib/api";
import { connectDB } from "@/lib/db";
import { updateMonitor } from "@/lib/monitorService";
import { monitorUpdateSchema } from "@/lib/schemas";

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/monitors/[id]">,
) {
  try {
    const { id } = await context.params;
    if (!Types.ObjectId.isValid(id)) return apiError("Invalid monitor id", 400);
    const parsed = monitorUpdateSchema.safeParse(await readJson(request));
    if (!parsed.success) return validationError(parsed.error);
    if (Object.keys(parsed.data).length === 0) {
      return apiError("Provide at least one field to update", 400);
    }
    await connectDB();
    const monitor = await updateMonitor(id, parsed.data);
    if (!monitor) return apiError("Monitor not found", 404);
    return json({ monitor });
  } catch (error) {
    return handleApiError(error);
  }
}
