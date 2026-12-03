import { draw, type CapstoneProbe } from "@/lib/capstone-helpers";

/**
 * One run of the inventory recipe: one possible week.
 *
 * 1. Draw the "once" node (average daily demand) a single time.
 * 2. For each day, draw demand centered on that average.
 * 3. Use that same day's demand for every bake quantity, then add up
 *    each option's profit from its compute line.
 *
 * Returning null is the "not written yet" signal simulateAll() looks for.
 */
export function simulateRun(probe: CapstoneProbe, rand: () => number): Record<string, number> | null {
  const days = Number(probe.scenario.params.periodLength);
  const salePrice = Number(probe.scenario.params.salePrice);
  const salvageValue = Number(probe.scenario.params.salvageValue);
  const unitCost = Number(probe.scenario.params.unitCost);

  // Drawn once per week — not inside the daily loop.
  const avgDemand = draw(probe, rand, "avg-demand");

  const totals: Record<string, number> = {};
  for (const c of probe.candidates) totals[c.id] = 0;

  for (let d = 0; d < days; d++) {
    const demand = draw(probe, rand, "demand", avgDemand);
    for (const c of probe.candidates) {
      const q = Number(String(c.id).replace("qty-", ""));
      const sold = Math.min(demand, q);
      const leftover = Math.max(q - demand, 0);
      totals[c.id] += salePrice * sold + salvageValue * leftover - unitCost * q;
    }
  }

  return totals;
}

/** Repeat simulateRun() for every run the recipe asks for (usually 10,000). */
export function simulateAll(probe: CapstoneProbe): Record<string, number[]> | null {
  const first = simulateRun(probe, Math.random);
  if (first === null) return null;

  const n = Number(probe.scenario.params.runs) || 10_000;
  const results: Record<string, number[]> = {};
  for (const c of probe.candidates) results[c.id] = new Array(n);

  for (let i = 0; i < n; i++) {
    const one = simulateRun(probe, Math.random);
    if (one === null) return null;
    for (const c of probe.candidates) results[c.id][i] = one[c.id];
  }
  return results;
}
