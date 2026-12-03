import type { GroupMeans } from "@/lib/causality-store";

export function GroupMeansChart({ groups }: { groups: GroupMeans[] }) {
  if (!groups?.length) return null;
  const max = Math.max(
    1,
    ...groups.flatMap((g) => [Math.abs(g.mean0), Math.abs(g.mean1)])
  );

  return (
    <div className="mt-4 space-y-4">
      {groups.map((g) => (
        <div key={g.label}>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">{g.label}</p>
          <div className="mt-1 space-y-1 text-sm">
            <Bar label={`X=0 (n=${g.n0})`} value={g.mean0} max={max} />
            <Bar label={`X=1 (n=${g.n1})`} value={g.mean1} max={max} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const width = Math.max(4, (Math.abs(value) / max) * 100);
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 shrink-0 text-muted">{label}</span>
      <div className="h-3 flex-1 rounded bg-surface">
        <div className="h-3 rounded bg-accent" style={{ width: `${width}%` }} />
      </div>
      <span className="w-14 text-right tabular-nums">{Number(value).toFixed(2)}</span>
    </div>
  );
}
