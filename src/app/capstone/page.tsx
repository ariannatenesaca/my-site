import { ComingSoon } from "@/components/ComingSoon";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";
import type { CapstoneProbe } from "@/lib/capstone-helpers";

export const metadata = { title: "Capstone" };

export const dynamic = "force-dynamic";

export default async function CapstonePage() {
  const latest = await loadLatest();
  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A full advocacy report on a decision domain I choose (staffing, inventory, pricing, or channels). Built after Lane 5."
      />
    );
  }

  const { probe, answer } = latest;
  const results = simulateAll(probe);
  const unit = String(probe.scenario.params.unit ?? "");
  const period = String(probe.scenario.params.periodName ?? "week");
  const chosen = answer.outcomes[answer.action];
  const pick = probe.candidates.find((c) => c.id === answer.action) ?? probe.candidates[0];
  const other = probe.candidates.find((c) => c.id !== answer.action) ?? probe.candidates[1];
  const otherOut = answer.outcomes[other.id];
  const typicalPick = Math.round(Number(chosen.typical));
  const typicalOther = Math.round(Number(otherOut.typical));
  const shortPick = Math.round(Number(chosen.chanceShort) * 100);
  const shortOther = Math.round(Number(otherOut.chanceShort) * 100);
  const lowPick = Math.round(Number(chosen.low));
  const highPick = Math.round(Number(chosen.high));
  const lowOther = Math.round(Number(otherOut.low));
  const highOther = Math.round(Number(otherOut.high));
  const beats = Math.round(Number(answer.chanceActionBeatsOther) * 100);
  const atLeast = Math.round(Number(probe.limit.atLeast));
  const maxIn100 = Math.round(Number(probe.limit.maxChance) * 100);
  const onceNode = probe.dag.nodes.find((n) => n.repeat === "once");
  const daysBehindAverage = Number(onceNode?.basedOn ?? probe.history?.length ?? 0);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        Lane 5 · live decision service
      </p>
      <h1 className="mt-3 text-4xl font-bold">
        Bake {pick.label} next week.
      </h1>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The recommendation</h2>
        <p data-capstone="recommendation" className="mt-3 max-w-prose text-muted">
          Bake {pick.label} next {period}. A typical {period} is {typicalPick} {unit}, and this
          plan falls short of {atLeast} in {shortPick} {period}s in 100.
        </p>
        <table className="mt-4 w-full max-w-md border-collapse text-sm">
          <tbody>
            <tr>
              <th className="border border-line bg-surface px-3 py-2 text-left font-semibold text-muted">
                Option
              </th>
              <td className="border border-line px-3 py-2">
                <strong data-capstone="action">{answer.action}</strong>
              </td>
            </tr>
            <tr>
              <th className="border border-line bg-surface px-3 py-2 text-left font-semibold text-muted">
                Typical result
              </th>
              <td className="border border-line px-3 py-2">
                <strong data-capstone="typical-result">{typicalPick}</strong>
                <span className="text-muted"> {unit}</span>
              </td>
            </tr>
            <tr>
              <th className="border border-line bg-surface px-3 py-2 text-left font-semibold text-muted">
                Chance of falling short
              </th>
              <td className="border border-line px-3 py-2">
                <strong data-capstone="chance-short">{shortPick} in 100</strong>
              </td>
            </tr>
          </tbody>
        </table>
        <p className="mt-5 max-w-prose text-muted">
          {other.label.charAt(0).toUpperCase() + other.label.slice(1)} has the better typical{" "}
          {period}, {typicalOther} {unit}, so you give up some typical profit by staying at{" "}
          {pick.label}. What you avoid is falling short too often: {other.label} misses the{" "}
          {atLeast} floor in {shortOther} {period}s in 100, above the {maxIn100} in 100 you can
          accept.
        </p>
        <p data-capstone="uncertainty" className="mt-5 max-w-prose text-muted">
          In 90 of 100 {period}s, {pick.label} lands between {lowPick} and {highPick} {unit}, and{" "}
          {other.label} lands between {lowOther} and {highOther}. In the same {period},{" "}
          {pick.label} comes out ahead of {other.label} in {beats} {period}s in 100. The average of
          how many loaves customers want rests on {daysBehindAverage} past days. Another month of
          days at the bakery would tell us much more.
        </p>
        <p className="mt-5 max-w-prose text-muted">
          If you could accept falling short more often than {maxIn100} {period}s in 100,{" "}
          {other.label} would look better because its typical {period} is higher. More days of
          demand could also change the call if they showed that {other.label} is steadier than it
          looks now.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">How the two options turned out</h2>
        <p className="mt-3 max-w-prose text-muted">
          Each stack is 10,000 possible {period}s of profit. The dashed line is the {atLeast}{" "}
          {unit} you need; more of the 80-loaf {period}s sit on the short side of that line.
        </p>
        {results ? (
          <OutcomeChart probe={probe} results={results} recommended={answer.action} unit={unit} />
        ) : (
          <p className="mt-4 text-muted">The 10,000 results are not available yet.</p>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">What the past days looked like</h2>
        {/* SENTENCE: what the history dots show */}
        <p className="mt-3 max-w-prose text-muted">
          These {probe.history?.length ?? 0} days are how many loaves customers wanted. Most days
          sat near 80; one day dropped to 60.
        </p>
        <HistoryChart probe={probe} />
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">The recipe</h2>
        {/* SENTENCE: what the arrows mean */}
        <p className="mt-3 max-w-prose text-muted">
          The top box is drawn once for the week, the middle box once each day around that
          average, and the bottom boxes add up the week&apos;s profit for each bake plan.
        </p>
        <RecipeDag probe={probe} />
      </section>
    </main>
  );
}

const BIN_COUNT = 40;
const WIDTH = 680;
const PANEL_H = 112;
const LABEL_W = 132;
const PAD_RIGHT = 20;
const PAD_TOP = 22;
const GAP = 36;
const AXIS_H = 36;

function OutcomeChart({
  probe,
  results,
  recommended,
  unit,
}: {
  probe: CapstoneProbe;
  results: Record<string, number[]>;
  recommended: string;
  unit: string;
}) {
  const atLeast = Number(probe.limit.atLeast);
  const all = probe.candidates.flatMap((c) => results[c.id] ?? []);
  const rawMin = Math.min(...all, atLeast);
  const rawMax = Math.max(...all, atLeast);
  const pad = (rawMax - rawMin) * 0.04 || 1;
  const min = rawMin - pad;
  const max = rawMax + pad;
  const span = max - min || 1;

  const histograms = probe.candidates.map((c) => ({
    id: c.id,
    label: c.label,
    counts: binCounts(results[c.id] ?? [], BIN_COUNT, min, max),
  }));
  const peak = Math.max(1, ...histograms.flatMap((h) => h.counts));

  const plotW = WIDTH - LABEL_W - PAD_RIGHT;
  const height = PAD_TOP + histograms.length * PANEL_H + (histograms.length - 1) * GAP + AXIS_H;
  const xOf = (v: number) => LABEL_W + ((v - min) / span) * plotW;
  const limitX = xOf(atLeast);
  const ticks = uniqueTicks([rawMin, atLeast, rawMax]);

  return (
    <div data-capstone="outcome-chart" className="mt-5 overflow-x-auto">
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        role="img"
        aria-label={`10,000 simulated ${unit} for each option, with a line at ${atLeast} ${unit}`}
        className="w-full max-w-3xl text-ink"
      >
        {histograms.map((h, i) => {
          const y0 = PAD_TOP + i * (PANEL_H + GAP);
          const isPick = h.id === recommended;
          return (
            <g key={h.id}>
              <text
                x={LABEL_W - 10}
                y={y0 + PANEL_H / 2}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-ink"
                fontSize="13"
                fontWeight={isPick ? 700 : 500}
              >
                {h.label}
              </text>
              {h.counts.map((count, b) => {
                const barH = (count / peak) * (PANEL_H - 2);
                const x = LABEL_W + (b / BIN_COUNT) * plotW;
                const w = Math.max(0.5, plotW / BIN_COUNT - 0.6);
                return (
                  <rect
                    key={b}
                    x={x}
                    y={y0 + PANEL_H - barH}
                    width={w}
                    height={barH}
                    className={isPick ? "fill-accent" : "fill-muted"}
                    opacity={0.9}
                  />
                );
              })}
              <line
                x1={LABEL_W}
                x2={LABEL_W + plotW}
                y1={y0 + PANEL_H}
                y2={y0 + PANEL_H}
                className="stroke-line"
                strokeWidth="1"
              />
            </g>
          );
        })}
        <line
          x1={limitX}
          x2={limitX}
          y1={PAD_TOP}
          y2={PAD_TOP + histograms.length * PANEL_H + (histograms.length - 1) * GAP}
          className="stroke-ink"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <text
          x={Math.min(Math.max(limitX, LABEL_W + 80), WIDTH - PAD_RIGHT - 80)}
          y={14}
          textAnchor="middle"
          className="fill-ink"
          fontSize="11"
          fontWeight={600}
        >
          {formatLimit(atLeast, unit)}
        </text>
        {ticks.map((t) => (
          <text
            key={t}
            x={xOf(t)}
            y={height - 8}
            textAnchor="middle"
            className="fill-muted"
            fontSize="11"
          >
            {Math.round(t)}
          </text>
        ))}
      </svg>
    </div>
  );
}

function binCounts(values: number[], bins: number, min: number, max: number): number[] {
  const counts = new Array(bins).fill(0);
  const span = max - min || 1;
  for (const v of values) {
    let i = Math.floor(((v - min) / span) * bins);
    if (i >= bins) i = bins - 1;
    if (i < 0) i = 0;
    counts[i]++;
  }
  return counts;
}

function uniqueTicks(values: number[]): number[] {
  const rounded = values.map((v) => Math.round(v));
  return [...new Set(rounded)].sort((a, b) => a - b);
}

function formatLimit(atLeast: number, unit: string): string {
  return `${Math.round(atLeast)} ${unit}`.trim();
}

type HistoryRow = Record<string, unknown>;

function HistoryChart({ probe }: { probe: CapstoneProbe }) {
  const rows = (probe.history ?? []) as HistoryRow[];
  const groups = groupHistory(rows);
  const allY = groups.flatMap((g) => g.points.map((p) => p.y));
  const allX = groups.flatMap((g) => g.points.map((p) => p.x));
  const yPad = Math.max(4, (Math.max(...allY) - Math.min(...allY)) * 0.15);
  const yMin = Math.min(...allY) - yPad;
  const yMax = Math.max(...allY, 1) + yPad;
  const xMin = Math.min(...allX, 1);
  const xMax = Math.max(...allX, 1);
  const left = 48;
  const right = 16;
  const top = 16;
  const bottom = 36;
  const plotW = WIDTH - left - right;
  const plotH = 180;
  const height = top + plotH + bottom + (groups.length > 1 ? 28 : 0);
  const xOf = (x: number) => left + ((x - xMin) / (xMax - xMin || 1)) * plotW;
  const yOf = (y: number) => top + plotH - ((y - yMin) / (yMax - yMin || 1)) * plotH;
  const item = String(probe.scenario.params.item ?? "demand");
  const colors = ["var(--accent)", "var(--ink)", "var(--muted)"];

  return (
    <div
      data-capstone="all-data-chart"
      data-points={rows.length}
      className="mt-5 overflow-x-auto"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        role="img"
        aria-label={`Past ${item} for each history row`}
        className="w-full max-w-3xl"
      >
        <line x1={left} x2={left} y1={top} y2={top + plotH} className="stroke-line" strokeWidth="1" />
        <line
          x1={left}
          x2={left + plotW}
          y1={top + plotH}
          y2={top + plotH}
          className="stroke-line"
          strokeWidth="1"
        />
        <text x={left - 8} y={top + 4} textAnchor="end" className="fill-muted" fontSize="11">
          {Math.round(yMax)}
        </text>
        <text x={left - 8} y={top + plotH} textAnchor="end" className="fill-muted" fontSize="11">
          {Math.round(yMin)}
        </text>
        {uniqueTicks(allX).map((x) => (
          <text key={x} x={xOf(x)} y={top + plotH + 18} textAnchor="middle" className="fill-muted" fontSize="11">
            {x}
          </text>
        ))}
        <text x={left + plotW / 2} y={height - 4} textAnchor="middle" className="fill-muted" fontSize="11">
          day
        </text>
        {groups.map((g, gi) => (
          <g key={g.key}>
            {g.points.map((p, i) => {
              const prev = g.points[i - 1];
              return (
                <g key={`${g.key}-${i}`}>
                  {prev ? (
                    <line
                      x1={xOf(prev.x)}
                      y1={yOf(prev.y)}
                      x2={xOf(p.x)}
                      y2={yOf(p.y)}
                      stroke={colors[gi % colors.length]}
                      strokeWidth="1.5"
                      opacity={0.35}
                    />
                  ) : null}
                  <circle cx={xOf(p.x)} cy={yOf(p.y)} r="5.5" fill={colors[gi % colors.length]} />
                </g>
              );
            })}
          </g>
        ))}
        {groups.length > 1
          ? groups.map((g, gi) => (
              <g key={`leg-${g.key}`}>
                <circle cx={left + gi * 140} cy={height - 10} r="4" fill={colors[gi % colors.length]} />
                <text x={left + gi * 140 + 10} y={height - 6} className="fill-ink" fontSize="11">
                  {g.label}
                </text>
              </g>
            ))
          : null}
      </svg>
    </div>
  );
}

function groupHistory(rows: HistoryRow[]): { key: string; label: string; points: { x: number; y: number }[] }[] {
  const point = (row: HistoryRow, i: number) => ({
    x: num(row.day) ?? i + 1,
    y: num(row.demand) ?? num(row.spend) ?? num(row.count) ?? 0,
  });
  if (rows.some((r) => r.shop != null)) {
    const keys = new Map<string, { key: string; label: string; points: { x: number; y: number }[] }>();
    rows.forEach((row, i) => {
      const patrick = row.patrick === true || row.wasThere === true || row.patrickPresent === true;
      const key = `${String(row.shop)}-${patrick ? "in" : "out"}`;
      const label = `${String(row.shop)}, ${patrick ? "Patrick there" : "Patrick not there"}`;
      if (!keys.has(key)) keys.set(key, { key, label, points: [] });
      keys.get(key)!.points.push(point(row, i));
    });
    return [...keys.values()];
  }
  if (rows.some((r) => r.price != null)) {
    const keys = new Map<string, { key: string; label: string; points: { x: number; y: number }[] }>();
    rows.forEach((row, i) => {
      const key = String(row.price);
      if (!keys.has(key)) keys.set(key, { key, label: `price ${key}`, points: [] });
      keys.get(key)!.points.push(point(row, i));
    });
    return [...keys.values()];
  }
  if (rows.some((r) => r.channel != null)) {
    const keys = new Map<string, { key: string; label: string; points: { x: number; y: number }[] }>();
    rows.forEach((row, i) => {
      const key = String(row.channel);
      if (!keys.has(key)) keys.set(key, { key, label: key, points: [] });
      keys.get(key)!.points.push(point(row, i));
    });
    return [...keys.values()];
  }
  return [{ key: "bakery", label: "bakery", points: rows.map((row, i) => point(row, i)) }];
}

function num(v: unknown): number | null {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function RecipeDag({ probe }: { probe: CapstoneProbe }) {
  const nodes = probe.dag.nodes;
  const ids = nodes.map((n) => n.id);
  const edges = (probe.dag.edges ?? [])
    .map((e) =>
      Array.isArray(e)
        ? (e as [string, string])
        : ([String((e as { from: string }).from), String((e as { to: string }).to)] as [string, string])
    )
    .filter(([from, to]) => ids.includes(from) && ids.includes(to));

  const preds = new Map(ids.map((id) => [id, [] as string[]]));
  const succs = new Map(ids.map((id) => [id, [] as string[]]));
  for (const [from, to] of edges) {
    preds.get(to)!.push(from);
    succs.get(from)!.push(to);
  }

  const onces = nodes.filter((n) => n.repeat === "once");
  const dailies = orderDailies(nodes.filter((n) => n.repeat === "daily"));
  const results = orderResults(
    nodes.filter((n) => n.repeat === "result"),
    dailies.map((n) => n.id),
    preds
  );

  const boxW = 158;
  const boxH = 56;
  const colGap = 24;
  const rowGap = 48;
  const pad = 20;
  const dailyCount = Math.max(dailies.length, 1);
  const resultCount = Math.max(results.length, 1);
  const cols = Math.max(dailyCount, resultCount, onces.length, 1);
  const width = pad * 2 + cols * boxW + (cols - 1) * colGap;
  const rowY = [pad, pad + boxH + rowGap, pad + 2 * (boxH + rowGap)];
  const height = pad * 2 + 3 * boxH + 2 * rowGap;

  const xAt = (index: number, count: number) => {
    const rowW = count * boxW + (count - 1) * colGap;
    const origin = (width - rowW) / 2;
    return origin + index * (boxW + colGap);
  };

  const dailyX = new Map(dailies.map((n, i) => [n.id, xAt(i, dailies.length)]));
  const pos = new Map<string, { x: number; y: number }>();

  dailies.forEach((n) => pos.set(n.id, { x: dailyX.get(n.id)!, y: rowY[1] }));

  onces.forEach((n) => {
    const kids = (succs.get(n.id) ?? []).filter((id) => dailyX.has(id));
    const xs = kids.map((id) => dailyX.get(id)!);
    const x = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : xAt(onces.indexOf(n), onces.length);
    pos.set(n.id, { x, y: rowY[0] });
  });

  if (results.length > 1 && results.every((n) => (preds.get(n.id) ?? []).length === 1) && new Set(results.map((n) => preds.get(n.id)![0])).size === 1) {
    const parentX = dailyX.get(preds.get(results[0].id)![0]) ?? xAt(0, 1);
    const rowW = results.length * boxW + (results.length - 1) * colGap;
    const origin = parentX + boxW / 2 - rowW / 2;
    results.forEach((n, i) => pos.set(n.id, { x: origin + i * (boxW + colGap), y: rowY[2] }));
  } else {
    results.forEach((n) => {
      const parents = (preds.get(n.id) ?? []).filter((id) => dailyX.has(id));
      const xs = parents.map((id) => dailyX.get(id)!);
      const x = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : xAt(results.indexOf(n), results.length);
      pos.set(n.id, { x, y: rowY[2] });
    });
  }

  nodes.forEach((n, i) => {
    if (!pos.has(n.id)) pos.set(n.id, { x: xAt(i, nodes.length), y: rowY[1] });
  });

  const numbered = [...nodes].sort((a, b) => {
    const pa = pos.get(a.id)!;
    const pb = pos.get(b.id)!;
    if (pa.y !== pb.y) return pa.y - pb.y;
    return pa.x - pb.x;
  });
  const numberOf = new Map(numbered.map((n, i) => [n.id, i + 1]));

  return (
    <div data-capstone="dag" data-nodes={nodes.length} className="mt-5">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Recipe as boxes and arrows: each result sits under the nodes that feed it"
      >
        <defs>
          <marker id="dag-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" className="fill-ink" />
          </marker>
        </defs>
        {edges.map(([from, to], i) => {
          const a = pos.get(from);
          const b = pos.get(to);
          if (!a || !b) return null;
          return (
            <line
              key={`${from}-${to}-${i}`}
              x1={a.x + boxW / 2}
              y1={a.y + boxH}
              x2={b.x + boxW / 2}
              y2={b.y}
              className="stroke-ink"
              strokeWidth="1.25"
              markerEnd="url(#dag-arrow)"
            />
          );
        })}
        {nodes.map((n) => {
          const p = pos.get(n.id);
          if (!p) return null;
          const label = `${numberOf.get(n.id)}. ${shortName(n)}`;
          return (
            <g key={n.id}>
              <rect
                x={p.x}
                y={p.y}
                width={boxW}
                height={boxH}
                rx="8"
                className="fill-surface stroke-line"
                strokeWidth="1"
              />
              <text
                x={p.x + boxW / 2}
                y={p.y + boxH / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-ink"
                fontSize="11"
                fontWeight={600}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted">
        {numbered.map((n) => (
          <li key={n.id} value={numberOf.get(n.id)}>
            {String(n.plain ?? n.id)}
          </li>
        ))}
      </ol>
    </div>
  );
}

function orderDailies<T extends { id: string; plain?: unknown }>(dailies: T[]): T[] {
  const slots = dailies.map((n) => patrickDailySlot(n));
  if (slots.every((s) => s !== null) && new Set(slots).size === dailies.length) {
    return dailies
      .map((n, i) => ({ n, s: slots[i] as number }))
      .sort((a, b) => a.s - b.s)
      .map((x) => x.n);
  }
  return dailies;
}

function orderResults<T extends { id: string }>(
  results: T[],
  dailyIds: string[],
  preds: Map<string, string[]>
): T[] {
  const rank = (id: string) => {
    const parents = preds.get(id) ?? [];
    const idxs = parents.map((p) => dailyIds.indexOf(p)).filter((i) => i >= 0);
    return idxs.length ? Math.min(...idxs) : 0;
  };
  return [...results].sort((a, b) => rank(a.id) - rank(b.id));
}

/** Shop 1 with him, Shop 2 without him, Shop 1 without him, Shop 2 with him. */
function patrickDailySlot(n: { id: string; plain?: unknown }): number | null {
  const t = `${n.id} ${String(n.plain ?? "")}`.toLowerCase();
  const shop = /shop\s*1|\bs1\b/.test(t) ? 1 : /shop\s*2|\bs2\b/.test(t) ? 2 : null;
  if (shop === null) return null;
  const without = /without|not there|no[-_ ]?(him|patrick)|absent/.test(t);
  const withHim = !without && /(with(\s+him)?|patrick|present|\bthere\b|[-_](with|in|him)\b)/.test(t);
  if (!withHim && !without) return null;
  if (shop === 1 && withHim) return 0;
  if (shop === 2 && without) return 1;
  if (shop === 1 && without) return 2;
  if (shop === 2 && withHim) return 3;
  return null;
}

function shortName(n: { id: string; plain?: unknown; repeat?: unknown; option?: unknown }): string {
  const t = `${n.id} ${String(n.plain ?? "")}`.toLowerCase();
  const shop = /shop\s*1|\bs1\b/.test(t) ? 1 : /shop\s*2|\bs2\b/.test(t) ? 2 : null;
  const without = /without|not there|no[-_ ]?(him|patrick)|absent/.test(t);
  const withHim = !without && /(with(\s+him)?|patrick|present|\bthere\b|[-_](with|in|him)\b)/.test(t);

  if (shop && n.repeat === "once") {
    return withHim
      ? `Shop ${shop}'s average, with Patrick`
      : `Shop ${shop}'s average, without Patrick`;
  }
  if (shop && n.repeat === "daily") {
    return withHim ? `Shop ${shop}, with Patrick` : `Shop ${shop}, without Patrick`;
  }
  if (n.repeat === "result" && shop) {
    return `Total if Shop ${shop}`;
  }

  const qty = String(n.option ?? n.id).match(/qty-(\d+)/)?.[1];
  if (qty) return `Profit at ${qty}`;
  if (n.repeat === "once" && /demand/.test(n.id)) return "Average demand";
  if (n.repeat === "daily" && /demand/.test(n.id)) return "Daily demand";
  return n.id.replace(/-/g, " ");
}
