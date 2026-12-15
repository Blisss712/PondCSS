import { TOTAL_LEVELS, TOTAL_STAGES } from "../data/levels";

export default function PageFooter() {
  return (
    <footer className="mx-auto w-full max-w-[1320px] px-4 pb-7 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 border-t border-ink/10 pt-5 text-[10px] font-semibold text-ink/30 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Four stages, {TOTAL_LEVELS} ponds, real CSS. Box model, flexbox,
          grid, then all three together.
        </p>
        <p className="flex items-center gap-1.5">
          <span className="font-display text-[12px] text-ink/45">
            Pondflex
          </span>
          · {TOTAL_STAGES} stages · React + Tailwind
        </p>
      </div>
    </footer>
  );
}
