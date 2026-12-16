import { useEffect, useRef } from "react";
import {
  AlignCenter,
  ArrowDownToLine,
  ArrowRight,
  CornerDownLeft,
  Eye,
  Grid3x3,
  MoveHorizontal,
  Sparkles,
  SquareDashedMousePointer,
  X,
} from "lucide-react";
import Frog from "./Frog";

const steps = [
  {
    number: "01",
    title: "Pick a level",
    body: "Four stages of 15 levels: Foundations, Flexbox, Grid, then a Capstone that mixes everything. Every level is open, so hop anywhere you like.",
    icon: MoveHorizontal,
  },
  {
    number: "02",
    title: "Write real CSS",
    body: "Style #pond as the container, or .frog-<color> for one frog. The pond updates as you type. Press Esc to leave the editor and use keyboard shortcuts; press Esc again to return to the code.",
    icon: AlignCenter,
  },
  {
    number: "03",
    title: "Check your landing",
    body: "Press Check pond — or Ctrl + Enter. Every frog must land on its matching pad and meet the level's size or style rules.",
    icon: ArrowDownToLine,
  },
  {
    number: "04",
    title: "Peek when stuck",
    body: "Hold the Peek button — or hold P — to see the finished pond. Release to jump back to your own CSS.",
    icon: Eye,
  },
  {
    number: "05",
    title: "Inspect the box model",
    body: "Hold the Inspect button — or hold I — to highlight each frog's margin, border, padding and content box. The pond outline and the space an auto margin takes are shown too. When a frog is nudged with position: relative or a transform, a dashed “space kept” outline marks the flow slot it still occupies. Release to hide it.",
    icon: SquareDashedMousePointer,
  },
  {
    number: "06",
    title: "Trace flex & grid",
    body: "Hold the Grid button — or hold G — to draw the pond's grid lines, numbered lines, track sizes and gaps, plus any named areas. Hold Flex — or hold F — to see the main and cross axes, each item's box and visual order, and the free space that justify-content creates. Release to hide it.",
    icon: Grid3x3,
  },
];

const cheats = [
  {
    title: "Foundations",
    items: ["width / height", "padding / margin", "border", "box-sizing", "border-radius", "position"],
  },
  {
    title: "Flexbox",
    items: ["justify-content", "align-items", "flex-direction", "flex-wrap", "align-content", "gap"],
  },
  {
    title: "Grid",
    items: ["grid-template-columns", "grid-template-rows", "grid-template-areas", "gap", "grid-column / row", "justify / align-self"],
  },
  {
    title: "Tailwind",
    items: ["w-* / h-*", "p-* / m-*", "flex / grid", "justify-* / items-*", "col-span-*", "rounded-*"],
  },
];

export default function HowToPlayModal({ open, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[#072f2a]/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-xl overflow-hidden rounded-[28px] border border-ink/15 bg-parchment shadow-[0_40px_100px_-24px_rgba(0,0,0,0.55)]">
        <div className="relative overflow-hidden border-b border-ink/10 bg-[#123f33] px-6 pb-6 pt-5 text-cream sm:px-8">
          <div
            className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full border border-cream/10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 right-12 h-48 w-48 rounded-full border border-cream/10"
            aria-hidden="true"
          />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-xl p-2 text-cream/50 transition hover:bg-white/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny"
            aria-label="Close instructions"
          >
            <X size={18} />
          </button>

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/[0.06] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.18em] text-cream/60">
            <Sparkles size={12} className="text-sunny" />
            60 ponds · 4 stages
          </div>
          <h2
            id="how-to-title"
            className="max-w-sm font-display text-[30px] font-semibold leading-[1.05] tracking-[-0.025em] sm:text-[36px]"
          >
            Learn CSS layout by moving frogs, not boxes.
          </h2>
          <div className="mt-4 flex items-center gap-2 text-[12px] font-semibold text-cream/55">
            <Frog color="mint" className="h-9 w-9" />
            Write a few lines of CSS. Watch the pond respond.
          </div>
        </div>

        <div className="px-6 py-5 sm:px-8 sm:py-6">
          <div className="space-y-3">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="flex gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-moss/15 bg-mint/20 text-moss">
                    <Icon size={17} strokeWidth={2.2} />
                  </div>
                  <div>
                    <p className="mb-0.5 text-[13px] font-extrabold text-ink">
                      <span className="mr-1.5 font-mono text-[9px] text-moss/50">
                        {step.number}
                      </span>
                      {step.title}
                    </p>
                    <p className="text-[12px] font-medium leading-5 text-ink/55">
                      {step.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-2xl border border-ink/10 bg-ink/[0.035] p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink/35">
                Cheat sheet
              </span>
              <span className="font-mono text-[9px] text-ink/25">4 stages</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {cheats.map((group) => (
                <div
                  key={group.title}
                  className="rounded-lg border border-ink/[0.08] bg-parchment/70 px-2.5 py-2"
                >
                  <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-moss/60">
                    {group.title}
                  </p>
                  <ul className="mt-1 space-y-0.5">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="truncate font-mono text-[9.5px] font-semibold text-ink/60"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ink/35">
              <CornerDownLeft size={12} />
              Ctrl + Enter checks the pond
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-[12px] font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny focus-visible:ring-offset-2"
            >
              Let&apos;s hop
              <ArrowRight size={15} strokeWidth={2.8} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
