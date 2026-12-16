import { useEffect, useRef } from "react";
import {
  Check,
  Moon,
  RotateCcw,
  Settings2,
  Sparkles,
  Sun,
  X,
} from "lucide-react";

export default function SettingsModal({
  open,
  onClose,
  nightMode,
  onToggleNightMode,
  onReset,
}) {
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
      aria-labelledby="settings-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-md overflow-hidden rounded-[28px] border border-ink/15 bg-parchment shadow-[0_40px_100px_-24px_rgba(0,0,0,0.55)]">
        <div className="relative overflow-hidden border-b border-ink/10 bg-[#123f33] px-6 pb-5 pt-5 text-cream">
          <div
            className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full border border-cream/10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 right-14 h-44 w-44 rounded-full border border-cream/10"
            aria-hidden="true"
          />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-xl p-2 text-cream/50 transition hover:bg-white/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny"
            aria-label="Close settings"
          >
            <X size={18} />
          </button>

          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/[0.06] px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.18em] text-cream/60">
            <Settings2 size={12} className="text-sunny" />
            Settings
          </div>
          <h2
            id="settings-title"
            className="font-display text-[28px] font-semibold leading-[1.05] tracking-[-0.025em]"
          >
            Tune your pond
          </h2>
          <p className="mt-2 max-w-[260px] text-[12px] font-semibold leading-5 text-cream/55">
            Small preferences that travel with your save.
          </p>
        </div>

        <div className="px-6 py-5">
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink/35">
              Appearance
            </span>
            <span className="font-mono text-[9px] text-ink/25">01</span>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-ink/[0.035] p-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-moss/15 bg-mint/20 text-moss">
              {nightMode ? (
                <Moon size={18} strokeWidth={2.2} />
              ) : (
                <Sun size={18} strokeWidth={2.2} />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-[13px] font-extrabold text-ink">
                Night mode
                {nightMode && (
                  <span className="rounded-full border border-moss/25 bg-mint/20 px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-[0.1em] text-moss">
                    on
                  </span>
                )}
              </p>
              <p className="mt-0.5 text-[11px] font-medium leading-4 text-ink/50">
                Moonlit colors that are easier on the eyes after dark.
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={nightMode}
              aria-label="Night mode"
              onClick={onToggleNightMode}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny focus-visible:ring-offset-2 focus-visible:ring-offset-parchment ${
                nightMode
                  ? "border-moss/50 bg-moss"
                  : "border-ink/15 bg-ink/15"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-cream shadow-[0_1px_3px_rgba(0,0,0,0.35)] transition-transform duration-200 ${
                  nightMode ? "translate-x-[25px]" : "translate-x-[3px]"
                }`}
              />
            </button>
          </div>

          <div className="mb-2 mt-5 flex items-center justify-between px-1">
            <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink/35">
              Progress
            </span>
            <span className="font-mono text-[9px] text-ink/25">02</span>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-coral/20 bg-coral/[0.06] p-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-coral/25 bg-coral/15 text-coral">
              <RotateCcw size={17} strokeWidth={2.3} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-extrabold text-ink">
                Reset all progress
              </p>
              <p className="mt-0.5 text-[11px] font-medium leading-4 text-ink/50">
                Clears every cleared pond and saved CSS from this browser.
              </p>
            </div>

            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-coral/35 bg-coral/10 px-3 text-[11px] font-extrabold text-coral transition hover:border-coral/60 hover:bg-coral/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50 focus-visible:ring-offset-2 focus-visible:ring-offset-parchment"
            >
              Reset
            </button>
          </div>

          <p className="mt-4 flex items-start gap-1.5 px-1 text-[10px] font-semibold leading-4 text-ink/35">
            <Sparkles
              size={11}
              className="mt-0.5 shrink-0 text-sunny"
              aria-hidden="true"
            />
            More settings will land here as Pondflex grows.
          </p>
        </div>

        <div className="flex items-center justify-end border-t border-ink/10 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-[12px] font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny focus-visible:ring-offset-2 focus-visible:ring-offset-parchment"
          >
            Done
            <Check size={15} strokeWidth={2.8} />
          </button>
        </div>
      </div>
    </div>
  );
}
