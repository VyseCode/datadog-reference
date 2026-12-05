import { ConsoleShell } from "@/components/ConsoleShell";
import { TraceDetailView } from "@/components/TraceDetailView";

export default async function TraceDetailPage({
  params,
}: PageProps<"/apm/traces/[id]">) {
  const { id } = await params;
  return (
    <ConsoleShell>
      <TraceDetailView id={id} />
    </ConsoleShell>
  );
}
