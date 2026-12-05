import { Dashboard, type WidgetKey } from "@/models/Dashboard";

export const DEFAULT_WIDGETS = [
  { key: "traffic", visible: true },
  { key: "latency", visible: true },
  { key: "error-rate", visible: true },
  { key: "top-services", visible: true },
] as { key: WidgetKey; visible: boolean }[];

export async function getOverviewDashboard() {
  const dashboard = await Dashboard.findOneAndUpdate(
    { slug: "overview" },
    {
      $setOnInsert: {
        slug: "overview",
        name: "Service overview",
        widgets: DEFAULT_WIDGETS,
      },
    },
    { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
  ).lean();

  return {
    id: dashboard._id.toString(),
    slug: dashboard.slug,
    name: dashboard.name,
    widgets: dashboard.widgets.map((item) => ({
      key: item.key as WidgetKey,
      visible: item.visible,
    })),
    updatedAt: dashboard.updatedAt.toISOString(),
  };
}

export async function saveOverviewDashboard(
  widgets: { key: WidgetKey; visible: boolean }[],
) {
  const orderedWidgets = widgets.map(({ key, visible }) => ({ key, visible }));
  const dashboard = await Dashboard.findOneAndUpdate(
    { slug: "overview" },
    {
      $set: { widgets: orderedWidgets },
      $setOnInsert: { name: "Service overview" },
    },
    { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
  ).lean();
  return {
    id: dashboard._id.toString(),
    slug: dashboard.slug,
    name: dashboard.name,
    widgets: dashboard.widgets.map((item) => ({
      key: item.key as WidgetKey,
      visible: item.visible,
    })),
    updatedAt: dashboard.updatedAt.toISOString(),
  };
}
