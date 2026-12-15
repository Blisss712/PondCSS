import { ArrowRight, Check, Play, Sparkles, Trophy } from "lucide-react";
import AppHeader from "../components/AppHeader";
import Frog from "../components/Frog";
import PageFooter from "../components/PageFooter";
import {
  LEVELS,
  STAGES,
  STAGE_SIZE,
  TOTAL_LEVELS,
  TOTAL_STAGES,
  colorFor,
  isStageComplete,
  stageProgress,
} from "../data/levels";

export default function LevelMenuPage({
  levelIndex,
  solved,
  onSelectLevel,
  onHelp,
  onReset,
}) {
  const activeLevel = LEVELS[levelIndex] ?? LEVELS[0];
  const nextLevel = LEVELS.find((level) => !solved.has(level.id)) ?? activeLevel;
  const allDone = solved.size === TOTAL_LEVELS;
  const progressPct = Math.round((solved.size / TOTAL_LEVELS) * 100);

  return (
    <>
      <AppHeader
        onHelp={onHelp}
        onReset={onReset}
        solvedCount={solved.size}
      />

      <main className="mx-auto w-full max-w-[1320px] px-4 pb-14 sm:px-6 lg:px-8">
        <section
          aria-labelledby="level-menu-heading"
          className="relative mb-6 overflow-hidden rounded-[28px] border border-ink/10 bg-parchment/75 p-5 shadow-[0_20px_55px_-38px_rgba(22,58,45,0.55)] backdrop-blur-sm sm:p-7"
        >
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border border-moss/10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full border border-moss/[0.07]"
            aria-hidden="true"
          />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-moss/15 bg-mint/15 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.18em] text-moss">
                <Sparkles size={12} />
                {TOTAL_STAGES} stages · {TOTAL_LEVELS} ponds
              </span>
              <h1
                id="level-menu-heading"
                className="mt-3 font-display text-[34px] font-semibold leading-[0.98] tracking-[-0.03em] text-ink sm:text-[44px]"
              >
                Pick your next pond
              </h1>
              <p className="mt-3 max-w-md text-[13px] font-medium leading-6 text-ink/60 sm:text-[14px]">
                Every pond is open. Write a little CSS, guide the frogs to
                their lily pads, and hop through the stages at your own pace.
              </p>

              <div className="mt-5 max-w-sm">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/40">
                  <span>Course progress</span>
                  <span className="font-mono text-ink/55">
                    {solved.size}/{TOTAL_LEVELS} cleared
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full border border-ink/10 bg-ink/[0.05]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-mint to-moss transition-[width] duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center md:flex-col md:items-stretch">
              <div className="hidden items-center justify-center gap-2 md:flex">
                <Frog color={nextLevel.colors[0]} className="h-14 w-14" />
                {allDone && (
                  <Trophy size={22} className="text-moss" aria-hidden="true" />
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectLevel(nextLevel.id)}
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#0c382e] bg-moss px-5 text-[12px] font-extrabold tracking-wide text-cream shadow-[0_4px_0_#0c382e] transition hover:-translate-y-0.5 hover:bg-[#347a5d] hover:shadow-[0_5px_0_#0c382e] active:translate-y-0 active:shadow-[0_2px_0_#0c382e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
              >
                <Play size={15} strokeWidth={2.8} />
                {allDone ? "Replay a pond" : solved.size > 0 ? "Continue" : "Start playing"}
                <ArrowRight
                  size={16}
                  strokeWidth={2.8}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </button>
              <p className="max-w-[190px] px-1 text-center text-[10px] font-semibold leading-4 text-ink/35">
                {allDone
                  ? "Every pond is cleared. Pick any stage to revisit."
                  : `Up next: S${nextLevel.stage}·L${String(nextLevel.stageLevel).padStart(2, "0")} — ${nextLevel.title}`}
              </p>
            </div>
          </div>
        </section>

        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-ink/30">
            Level select
          </h2>
          <span className="font-mono text-[10px] font-semibold text-ink/35">
            {solved.size}/{TOTAL_LEVELS} cleared
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {STAGES.map((stage) => {
            const complete = isStageComplete(stage, solved);
            const active = stage.id === activeLevel.stage;
            const done = stageProgress(stage, solved);
            const accent = colorFor(stage.accent);

            return (
              <article
                key={stage.id}
                className={`rounded-[24px] border p-4 transition sm:p-5 ${
                  active
                    ? "border-moss/35 bg-parchment shadow-[0_16px_36px_-26px_rgba(22,58,45,0.65)]"
                    : "border-ink/10 bg-parchment/55"
                }`}
              >
                <div className="mb-3 flex items-start justify-between gap-3 px-0.5">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-mono text-[13px] font-bold"
                      style={{
                        backgroundColor: `${accent.base}22`,
                        borderColor: `${accent.base}55`,
                        color: accent.deep,
                      }}
                    >
                      {stage.id}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-[22px] font-semibold leading-none tracking-[-0.02em] text-ink">
                        {stage.name}
                      </h3>
                      <p className="mt-1.5 text-[11px] font-semibold text-ink/45">
                        {stage.tagline}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold ${
                      complete
                        ? "border-moss/25 bg-mint/20 text-moss"
                        : "border-ink/10 bg-parchment/70 text-ink/40"
                    }`}
                  >
                    {complete && <Check size={11} strokeWidth={3.4} />}
                    {done}/{STAGE_SIZE}
                  </span>
                </div>

                <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-ink/[0.06]">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{
                      width: `${(done / STAGE_SIZE) * 100}%`,
                      backgroundColor: accent.base,
                    }}
                  />
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {stage.levels.map((level) => {
                    const levelDone = solved.has(level.id);
                    const current = level.id === activeLevel.id;

                    return (
                      <button
                        key={level.id}
                        type="button"
                        onClick={() => onSelectLevel(level.id)}
                        className={`relative flex h-11 items-center justify-center rounded-xl border font-mono text-[14px] font-bold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny focus-visible:ring-offset-2 focus-visible:ring-offset-cream ${
                          current
                            ? "border-[#0c382e] bg-moss text-cream shadow-[0_2px_0_#0c382e]"
                            : levelDone
                              ? "border-moss/30 bg-mint/25 text-moss hover:border-moss/50 hover:bg-mint/40"
                              : "border-ink/10 bg-parchment text-ink/45 hover:border-moss/30 hover:bg-mint/15 hover:text-ink"
                        }`}
                        aria-label={`Stage ${stage.id}, level ${level.stageLevel}: ${level.title}${
                          levelDone ? ", cleared" : ""
                        }`}
                        aria-current={current ? "step" : undefined}
                        title={`Stage ${stage.id} · Level ${level.stageLevel}: ${level.title}${
                          levelDone ? " (cleared)" : ""
                        }`}
                      >
                        {level.stageLevel}
                        {levelDone && !current && (
                          <Check
                            size={10}
                            className="absolute right-1 top-1 text-moss"
                            strokeWidth={3.5}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <PageFooter />
    </>
  );
}
