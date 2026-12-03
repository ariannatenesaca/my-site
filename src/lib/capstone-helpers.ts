/**
 * Shared types and helpers for the capstone decide route.
 * simulateRun() lives in capstone-simulate.ts and calls draw() from here.
 */

export interface CapstoneProbe {
  probeId?: string;
  type: string;
  domain: string;
  yours?: boolean;
  scenario: {
    narrative: string;
    params: Record<string, any>;
    decisionRule?: string;
  };
  history?: unknown[];
  candidates: { id: string; label: string }[];
  limit: { atLeast: number; maxChance: number; plain?: string };
  dag: {
    nodes: Array<{
      id: string;
      draw?: { type: string; mean: number | string; sd: number };
      [key: string]: unknown;
    }>;
    edges: unknown[];
  };
}

export interface Outcome {
  typical: number;
  low: number;
  high: number;
  chanceShort: number;
}

export interface CapstoneAnswer {
  action: string;
  outcomes: Record<string, Outcome>;
  chanceActionBeatsOther: number;
  reasoning: string;
}

/** One standard-normal draw from a [0, 1) random source (Box–Muller). */
function standardNormal(rand: () => number): number {
  const u1 = Math.max(rand(), 1e-12);
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Draw one node from the recipe. Pass `meanOverride` when this node's mean
 * is another node (inventory: daily demand centered on this week's average).
 */
export function draw(
  probe: CapstoneProbe,
  rand: () => number,
  nodeId: string,
  meanOverride?: number
): number {
  const node = probe.dag.nodes.find((n) => n.id === nodeId);
  if (!node?.draw) {
    throw new Error(`no draw spec for node "${nodeId}"`);
  }
  const mean =
    meanOverride !== undefined
      ? meanOverride
      : typeof node.draw.mean === "number"
        ? node.draw.mean
        : 0;
  return mean + Number(node.draw.sd) * standardNormal(rand);
}

function quantile(sorted: number[], p: number): number {
  const i = (sorted.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  if (lo === hi) return sorted[lo];
  return sorted[lo] * (hi - i) + sorted[hi] * (i - lo);
}

/** Median, 5th–95th range, and share of runs below the reader's floor. */
export function summarize(values: number[], atLeast: number): Outcome {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    typical: quantile(sorted, 0.5),
    low: quantile(sorted, 0.05),
    high: quantile(sorted, 0.95),
    chanceShort: values.filter((v) => v < atLeast).length / values.length,
  };
}
