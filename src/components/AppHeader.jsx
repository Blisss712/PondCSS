import {
  ArrowLeft,
  Clock,
  HelpCircle,
  Settings2,
  Trophy,
} from "lucide-react";
import { TOTAL_LEVELS, TOTAL_STAGES } from "../data/levels";
import Frog from "./Frog";

export default function AppHeader({
  onHelp,
  onSettings,
  onBack,
  solvedCount,
  nightMode,
}) {
  return (
    <header className="relative z-30">
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-4 pb-3 pt-4 sm:px-6 sm:pb-4 sm:pt-5 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-ink/10 bg-parchment/70 px-2.5 text-[11px] font-extrabold text-ink/55 transition hover:border-ink/20 hover:bg-parchment hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss/60 focus-visible:ring-offset-2 focus-visible:ring-offset-parchment sm:px-3"
              aria-label="Back to level menu"
              title="Back to level menu"
            >
              <ArrowLeft size={16} strokeWidth={2.5} />
              <span className="hidden sm:inline">Levels</span>
            </button>
          )}
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#0b3029] bg-[#123f33] shadow-[0_4px_0_#0b3029] sm:h-12 sm:w-12">
            <Frog color="mint" className="h-9 w-9 sm:h-10 sm:w-10" />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-cream bg-sunny" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-[23px] font-semibold leading-none tracking-[-0.025em] text-ink sm:text-[26px]">
                Pondflex
              </span>
              {solvedCount === TOTAL_LEVELS && (
                <Trophy
                  size={15}
                  className="hidden text-moss sm:block"
                  aria-label="All ponds cleared"
                />
              )}
            </div>
            <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-[0.15em] text-ink/35">
              CSS layout, one hop at a time
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="mr-1 hidden items-center gap-1.5 rounded-full border border-ink/10 bg-parchment/60 px-3 py-2 text-[10px] font-bold text-ink/45 md:flex">
            <Clock size={13} strokeWidth={2.3} />
            {TOTAL_STAGES} stages · {TOTAL_LEVELS} ponds
          </div>
          <button
            type="button"
            onClick={onHelp}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink/10 bg-parchment/70 px-3 text-[11px] font-extrabold text-ink/60 transition hover:border-ink/20 hover:bg-parchment hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss/60 focus-visible:ring-offset-2 focus-visible:ring-offset-parchment"
          >
            <HelpCircle size={16} strokeWidth={2.4} />
            <span className="hidden sm:inline">How to play</span>
          </button>
          <button
            type="button"
            onClick={onSettings}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10 bg-parchment/70 text-ink/35 transition hover:border-moss/30 hover:bg-mint/15 hover:text-moss focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss/50 focus-visible:ring-offset-2 focus-visible:ring-offset-parchment"
            aria-label="Open settings"
            title="Settings"
          >
            <Settings2 size={16} strokeWidth={2.4} />
            {nightMode && (
              <span
                className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border border-parchment bg-sunny"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
