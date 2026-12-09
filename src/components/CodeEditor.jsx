import { useRef } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";

export default function CodeEditor({
  code,
  onChange,
  onSubmit,
  onReset,
  errors,
}) {
  const textareaRef = useRef(null);
  const gutterRef = useRef(null);
  const lines = code.split("\n");

  function handleKeyDown(event) {
    if (event.key === "Tab") {
      event.preventDefault();
      const textarea = event.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const nextCode = `${code.slice(0, start)}  ${code.slice(end)}`;
      onChange(nextCode);
      requestAnimationFrame(() => {
        textarea.selectionStart = start + 2;
        textarea.selectionEnd = start + 2;
      });
    }

    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      onSubmit();
    }
  }

  function syncScroll(event) {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = event.currentTarget.scrollTop;
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-ink/20 bg-[#102f29] shadow-[0_16px_32px_-22px_rgba(10,48,42,0.85)]">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.035] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-coral" />
            <span className="h-2.5 w-2.5 rounded-full bg-sunny" />
            <span className="h-2.5 w-2.5 rounded-full bg-mint" />
          </div>
          <span className="truncate font-mono text-[11px] font-medium tracking-wide text-cream/55">
            pond.css
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-mint/20 bg-mint/10 px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-mint sm:flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />
            Live
          </span>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg p-1.5 text-cream/45 transition hover:bg-white/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny"
            aria-label="Reset this level's CSS"
            title="Reset CSS"
          >
            <RotateCcw size={15} strokeWidth={2.4} />
          </button>
        </div>
      </div>

      <div className="flex h-[196px] sm:h-[214px]">
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-10 shrink-0 overflow-hidden border-r border-white/[0.07] bg-black/[0.12] py-4 text-right font-mono text-[12px] leading-6 text-cream/20"
        >
          {lines.map((_, index) => (
            <div key={index} className="pr-2.5">
              {index + 1}
            </div>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          value={code}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={syncScroll}
          wrap="off"
          spellCheck="false"
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Flexbox CSS editor"
          className="editor-textarea h-full min-w-0 flex-1 resize-none bg-transparent px-4 py-4 font-mono text-[12.5px] leading-6 text-[#f7f1dd] caret-sunny outline-none placeholder:text-cream/25 sm:text-[13px]"
        />
      </div>

      <div className="flex min-h-11 items-center justify-between gap-3 border-t border-white/10 bg-black/[0.12] px-4 py-2.5">
        {errors.length ? (
          <p
            className="flex min-w-0 items-start gap-2 text-[11px] leading-4 text-sunny/95"
            aria-live="polite"
          >
            <AlertCircle className="mt-0.5 shrink-0" size={13} />
            <span className="truncate">
              {errors[0]}
              {errors.length > 1 ? ` (+${errors.length - 1} more)` : ""}
            </span>
          </p>
        ) : (
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-cream/30">
            <span className="h-1.5 w-1.5 rounded-full bg-mint/70" />
            Styles apply as you type
          </p>
        )}
        <span className="hidden shrink-0 rounded-md border border-white/10 px-1.5 py-1 font-mono text-[9px] text-cream/30 sm:block">
          Ctrl / ⌘ + ↵
        </span>
      </div>
    </div>
  );
}
