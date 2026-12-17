import { Code2, Lightbulb, Sparkles } from "lucide-react";
import { colorFor } from "../data/levels";
import InlineText from "./InlineText";

export default function LevelCard({
  level,
  showHint,
  onToggleHint,
  attempts,
  onReveal,
  spaceHighlight,
  onToggleSpace,
  onToggleAll,
}) {
  return (
    <section className="relative overflow-hidden rounded-[26px] border border-ink/10 bg-parchment/75 p-5 shadow-[0_20px_55px_-38px_rgba(22,58,45,0.55)] backdrop-blur-sm sm:p-6">
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full border border-moss/10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-20 h-52 w-52 rounded-full border border-moss/[0.07]"
        aria-hidden="true"
      />

      <div className="relative">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="rounded-lg border border-ink/10 bg-ink/[0.04] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-ink/45"
              title={`${level.stageName}: stage ${level.stage}, level ${level.stageLevel}`}
            >
              S{level.stage} · L{String(level.stageLevel).padStart(2, "0")}
            </span>
            <span className="rounded-lg border border-moss/15 bg-mint/15 px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.14em] text-moss">
              {level.eyebrow}
            </span>
          </div>
          <div
            className="color-palette shrink-0"
            role="group"
            aria-label="Highlight frog space"
          >
            {level.colors.map((color) => {
              const palette = colorFor(color);
              const active = spaceHighlight === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onToggleSpace?.(color)}
                  aria-pressed={active}
                  aria-label={`${active ? "Hide" : "Show"} ${palette.label} frog's space`}
                  title={`${active ? "Hide" : "Show"} ${palette.label}'s space`}
                  className={`color-palette__swatch ${
                    active ? "color-palette__swatch--active" : ""
                  }`}
                  style={{
                    "--swatch-color": palette.base,
                    "--swatch-glow": palette.glow,
                  }}
                >
                  <span className="color-palette__dot" aria-hidden="true" />
                </button>
              );
            })}
            <span className="color-palette__divider" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onToggleAll?.()}
              aria-pressed={spaceHighlight === "all"}
              aria-label={`${spaceHighlight === "all" ? "Hide" : "Show"} every frog's space`}
              title={`${spaceHighlight === "all" ? "Hide" : "Show"} every frog's space (or press A)`}
              className={`color-palette__swatch color-palette__swatch--all ${
                spaceHighlight === "all" ? "color-palette__swatch--active" : ""
              }`}
            >
              All
            </button>
          </div>
        </div>

        <h1 className="font-display text-[32px] font-semibold leading-[0.98] tracking-[-0.03em] text-ink sm:text-[38px]">
          {level.title}
        </h1>
        <p className="mt-2.5 max-w-md text-[13px] font-medium leading-6 text-ink/60 sm:text-[14px]">
          {level.brief}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-ink/10 bg-ink/[0.035] px-2.5 py-1.5 font-mono text-[10px] font-semibold text-ink/55">
            <Code2 size={12} strokeWidth={2.4} className="text-moss/65" />
            {level.concept}
          </span>
          <button
            type="button"
            onClick={onToggleHint}
            aria-expanded={showHint}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny focus-visible:ring-offset-2 focus-visible:ring-offset-parchment ${
              showHint
                ? "border-sunny/50 bg-sunny/20 text-honey-deep"
                : "border-ink/10 bg-transparent text-ink/40 hover:border-ink/20 hover:text-ink/70"
            }`}
          >
            <Lightbulb size={12} strokeWidth={2.5} />
            {showHint ? "Hide hint" : "Need a hint?"}
          </button>
        </div>

        {showHint && (
          <div className="mt-3 rounded-xl border border-sunny/40 bg-sunny/[0.11] px-3.5 py-3">
            <div className="flex items-start gap-2.5">
              <Lightbulb
                size={15}
                className="mt-0.5 shrink-0 text-honey"
                strokeWidth={2.4}
              />
              <div className="min-w-0">
                <p className="text-[11.5px] font-medium leading-5 text-honey-ink">
                  <InlineText text={level.hint} />
                </p>
                {attempts >= 2 && (
                  <button
                    type="button"
                    onClick={onReveal}
                    className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-extrabold text-honey-deep underline decoration-honey/35 underline-offset-2 transition hover:text-ink"
                  >
                    <Sparkles size={11} />
                    Reveal the CSS
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
