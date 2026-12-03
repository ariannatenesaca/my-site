import { ComingSoon } from "@/components/ComingSoon";
import { GroupMeansChart } from "@/components/causality/GroupMeansChart";
import { loadLatest } from "@/lib/causality-store";

export const metadata = { title: "Causality Audit" };

// Freshness contract: without this line, Next.js may serve a cached copy of
// this page, and the grader would see stale numbers seconds after your API
// answered. force-dynamic re-renders the page on every request.
export const dynamic = "force-dynamic";

export default async function CausalityPage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={4}
        title="Causality Audit"
        description="A service that tells forks from pipes from colliders, and knows when to stratify. Built after Lane 4."
      />
    );
  }

  const probe = latest.probe;
  const answer = latest.answer;
  const summary = latest.summary;
  const structure = String(answer.structure ?? "");
  const verdict = answer.causal ? "causal" : "not causal";
  const effect = Number(answer.stratifiedEffect);
  const dag =
    structure === "pipe" || structure === "collider" || structure === "direct" || structure === "fork"
      ? structure
      : "fork";

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        Lane 4 · live decision service
      </p>
      <h1 className="mt-3 text-4xl font-bold">My Causality Audit Service</h1>
      {/* TODO(yours): one sentence, your words, on what this service does. */}
      <p className="mt-4 max-w-prose text-muted">
        I built this so I can tell whether a third variable is a reason to split the data or a
        trap that would make a fake pattern look real.
      </p>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The latest case</h2>
        <p className="mt-3 max-w-prose text-muted">{String(probe?.context?.narrative ?? "")}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The audit</h2>
        <ul className="mt-3 space-y-1 rounded-xl border border-line border-l-4 border-l-accent bg-surface p-5 text-lg">
          <li>
            Structure: <strong data-causality="structure">{structure}</strong>
          </li>
          <li>
            Verdict: <strong data-causality="verdict">{verdict}</strong>
          </li>
          <li>
            Stratified effect: <strong data-causality="stratified-effect">{effect.toFixed(3)}</strong>
          </li>
        </ul>
        {typeof answer.reasoning === "string" && (
          <p className="mt-3 max-w-prose text-muted">{answer.reasoning}</p>
        )}
        {/* TODO(yours): one sentence on when stratifying helps versus when it hides the effect. */}
        <p className="mt-3 max-w-prose text-sm text-muted">
          Stratifying is the right move when Z sits behind the choice of X; if Z is on the path
          from X to Y, splitting on it would hide the very effect I care about.
        </p>
      </section>

      {summary?.groups?.length ? (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">What the data looked like</h2>
          <GroupMeansChart groups={summary.groups} />
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The model behind it</h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          data-causality="dag"
          src={`/images/causality/${dag}.png`}
          alt={`DAG for a ${dag} structure.`}
          className="mt-3 w-full max-w-md rounded-lg border border-line bg-white p-3"
        />
        {/* TODO(yours): one sentence on what this DAG is saying in this latest case. */}
        <p className="mt-3 max-w-prose text-sm text-muted">
          This picture is the structure I just named: arrows show what I treated as a cause, and
          Z is drawn in the spot that matches that call.
        </p>
      </section>
    </main>
  );
}
