import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, RotateCcw, Sparkles, Trophy, X } from "lucide-react";
import {
  TOTAL_LEVELS,
  TOTAL_STAGES,
  makeConfetti,
  solutionSnippet,
} from "../data/levels";
import Frog from "./Frog";
import InlineText from "./InlineText";

export default function SuccessOverlay({
  level,
  stage,
  nextStage,
  isFinal,
  isStageFinal,
  onPrimary,
  onSecondary,
}) {
  const [confetti] = useState(() =>
    makeConfetti(isFinal ? 46 : isStageFinal ? 34 : 26),
  );
  const primaryRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    primaryRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onSecondary();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSecondary]);

  const eyebrow = isFinal
    ? "Course mastered"
    : isStageFinal
      ? "Stage complete"
      : "Nice hop";

  const title = isFinal
    ? "All 60 ponds mastered!"
    : isStageFinal
      ? `${stage.name} cleared!`
      : "Ribbit. That's it.";

  const summary = isFinal
    ? `All ${TOTAL_LEVELS} ponds across ${TOTAL_STAGES} stages are yours. You can shape a box, flex a row, place a grid, and combine all three — with a Tailwind utility for every move.`
    : isStageFinal
      ? stage.summary
      : level.lesson;

  const primaryLabel = isFinal
    ? "Play again"
    : isStageFinal && nextStage
      ? "Next stage"
      : "Next pond";

  return createPortal(
    <div
      className="fixed inset-0 z-[70] overflow-y-auto overflow-x-hidden bg-[#052b27]/75 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-title"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {confetti.map((piece) => (
          <span
            key={piece.id}
            className="confetti-piece"
            style={{
              left: piece.left,
              width: piece.width,
              height: piece.height,
              backgroundColor: piece.color,
              borderRadius: piece.round ? "999px" : "2px",
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              "--spin": piece.rotate,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex min-h-full items-start justify-center p-3 sm:p-5">
        <div className="success-card relative my-auto w-full max-w-md overflow-hidden rounded-[26px] border border-ink/15 bg-parchment shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)]">
          <div className="relative flex items-center justify-between border-b border-ink/10 px-5 py-3">
            <span className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-moss">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint/30 text-moss">
                <Check size={12} strokeWidth={3} />
              </span>
              Pond {String(level.id).padStart(2, "0")} cleared
            </span>
            <button
              type="button"
              onClick={onSecondary}
              className="rounded-lg p-1.5 text-ink/35 transition hover:bg-ink/5 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss"
              aria-label="Close success message"
            >
              <X size={17} />
            </button>
          </div>

          <div className="px-5 pb-5 pt-4 sm:px-7 sm:pb-6">
            <div className="mb-4 flex items-start gap-3">
              <div className="relative mt-0.5 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-moss/15 bg-mint/20">
                {isFinal || isStageFinal ? (
                  <Trophy size={28} className="text-moss" strokeWidth={2.2} />
                ) : (
                  <Frog color={level.colors[0]} className="h-11 w-11" />
                )}
                <Sparkles
                  size={16}
                  className="absolute -right-1.5 -top-1.5 text-sunny"
                  fill="currentColor"
                />
              </div>

              <div>
                <p className="mb-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-moss/60">
                  {eyebrow}
                </p>
                <h2
                  id="success-title"
                  className="font-display text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink"
                >
                  {title}
                </h2>
              </div>
            </div>

            <p className="text-[13px] font-medium leading-6 text-ink/70">
              <InlineText text={summary} />
            </p>

            <div className="mt-4 overflow-hidden rounded-xl border border-ink/10 bg-[#102f29]">
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-cream/35">
                  The winning move
                </span>
                <span className="flex gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 rounded-full bg-coral/70" />
                  <span className="h-1.5 w-1.5 rounded-full bg-sunny/70" />
                  <span className="h-1.5 w-1.5 rounded-full bg-mint/70" />
                </span>
              </div>
              <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[10.5px] leading-5 text-[#f6efd9]">
                {solutionSnippet(level)}
              </pre>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-white/10 bg-white/[0.03] px-3 py-2">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-cream/30">
                  Tailwind version
                </span>
                <code className="max-w-[75%] text-right font-mono text-[10px] font-semibold text-sunny/90">
                  {level.tailwind}
                </code>
              </div>
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
              <button
                type="button"
                onClick={onSecondary}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-transparent px-4 text-[12px] font-extrabold text-ink/60 transition hover:border-ink/25 hover:bg-ink/[0.04] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-2 focus-visible:ring-offset-parchment"
              >
                {isFinal ? "Revisit the pond" : "Stay here"}
              </button>
              <button
                ref={primaryRef}
                type="button"
                onClick={onPrimary}
                className="group inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#0d3a30] bg-moss px-4 text-[12px] font-extrabold text-cream shadow-[0_4px_0_#0d3a30] transition hover:-translate-y-0.5 hover:bg-[#347a5d] hover:shadow-[0_5px_0_#0d3a30] active:translate-y-0 active:shadow-[0_2px_0_#0d3a30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny focus-visible:ring-offset-2 focus-visible:ring-offset-parchment"
              >
                {isFinal ? (
                  <>
                    <RotateCcw size={15} strokeWidth={2.8} />
                    {primaryLabel}
                  </>
                ) : (
                  <>
                    {primaryLabel}
                    <ArrowRight
                      size={16}
                      strokeWidth={2.8}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
