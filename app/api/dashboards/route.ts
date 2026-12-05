import { connectDB } from "@/lib/db";
import { handleApiError, json, readJson, validationError } from "@/lib/api";
import { getOverviewDashboard, saveOverviewDashboard } from "@/lib/dashboardService";
import { dashboardUpdateSchema } from "@/lib/schemas";

export async function GET() {
  try {
    await connectDB();
    return json({ dashboard: await getOverviewDashboard() });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const parsed = dashboardUpdateSchema.safeParse(await readJson(request));
    if (!parsed.success) return validationError(parsed.error);
    await connectDB();
    return json({ dashboard: await saveOverviewDashboard(parsed.data.widgets) });
  } catch (error) {
    return handleApiError(error);
  }
}
