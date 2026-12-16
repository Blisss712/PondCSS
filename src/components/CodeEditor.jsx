import { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, ChevronDown, RotateCcw } from "lucide-react";

function isCommented(line) {
  const trimmed = line.trim();
  return (
    trimmed.length >= 4 && trimmed.startsWith("/*") && trimmed.endsWith("*/")
  );
}

function commentLine(line) {
  const indent = line.match(/^[ \t]*/)[0];
  const body = line.slice(indent.length);
  return `${indent}/* ${body} */`;
}

function uncommentLine(line) {
  const match = line.match(/^([ \t]*)\/\*\s?([\s\S]*?)\s?\*\/[ \t]*$/);
  if (!match) return line;
  return `${match[1]}${match[2]}`;
}

export default function CodeEditor({
  code,
  onChange,
  onSubmit,
  onReset,
  errors,
  inputRef,
}) {
  const localRef = useRef(null);
  const textareaRef = inputRef ?? localRef;
  const gutterRef = useRef(null);
  const errorListId = useId();
  const [focused, setFocused] = useState(false);
  const [errorsOpen, setErrorsOpen] = useState(false);
  const lines = code.split("\n");
  const showErrorList = errorsOpen && errors.length > 0;

  useEffect(() => {
    if (errors.length === 0) setErrorsOpen(false);
  }, [errors.length]);

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.blur();
      return;
    }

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

    if (event.key === "/" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      toggleComment(event.currentTarget);
    }
  }

  function toggleComment(textarea) {
    const { value, selectionStart, selectionEnd } = textarea;
    const blockStart = value.lastIndexOf("\n", selectionStart - 1) + 1;
    const endIndex =
      selectionEnd > selectionStart && value[selectionEnd - 1] === "\n"
        ? selectionEnd - 1
        : selectionEnd;
    let blockEnd = value.indexOf("\n", endIndex);
    if (blockEnd === -1) blockEnd = value.length;

    const block = value.slice(blockStart, blockEnd);
    const lines = block.split("\n");
    const nonEmpty = lines.filter((line) => line.trim() !== "");
    if (nonEmpty.length === 0) return;

    const allCommented = nonEmpty.every(isCommented);
    const nextLines = lines.map((line) => {
      if (line.trim() === "") return line;
      return allCommented ? uncommentLine(line) : commentLine(line);
    });
    const nextBlock = nextLines.join("\n");
    const delta = nextBlock.length - block.length;

    function mapOffset(offset) {
      if (offset <= blockStart) return offset;
      if (offset >= blockEnd) return offset + delta;

      const before = block.slice(0, offset - blockStart);
      const lineIdx = before.split("\n").length - 1;
      const col = before.length - (before.lastIndexOf("\n") + 1);
      const oldLine = lines[lineIdx] ?? "";
      const newLine = nextLines[lineIdx] ?? oldLine;
      const oldIndent = oldLine.match(/^[ \t]*/)[0].length;
      const newIndent = newLine.match(/^[ \t]*/)[0].length;
      const nextCol = Math.min(
        col >= oldIndent ? newIndent + (col - oldIndent) : col,
        newLine.length,
      );
      let mapped = blockStart;
      for (let i = 0; i < lineIdx; i += 1) {
        mapped += nextLines[i].length + 1;
      }
      return mapped + nextCol;
    }

    const nextStart = mapOffset(selectionStart);
    const nextEnd = mapOffset(selectionEnd);
    onChange(value.slice(0, blockStart) + nextBlock + value.slice(blockEnd));
    requestAnimationFrame(() => {
      textarea.selectionStart = nextStart;
      textarea.selectionEnd = nextEnd;
    });
  }

  function syncScroll(event) {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = event.currentTarget.scrollTop;
    }
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-[#102f29] shadow-[0_16px_32px_-22px_rgba(10,48,42,0.85)] transition-colors duration-200 ${
        focused
          ? "border-moss/50 ring-1 ring-mint/25"
          : "border-ink/20"
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.035] px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-coral" />
            <span className="h-2.5 w-2.5 rounded-full bg-sunny" />
            <span className="h-2.5 w-2.5 rounded-full bg-mint" />
          </div>
          <span
            className={`truncate font-mono text-[11px] font-medium tracking-wide transition-colors ${
              focused ? "text-cream/85" : "text-cream/55"
            }`}
          >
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
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onScroll={syncScroll}
          wrap="off"
          spellCheck="false"
          autoCapitalize="off"
          autoCorrect="off"
          aria-label="Flexbox CSS editor"
          className="editor-textarea h-full min-w-0 flex-1 resize-none bg-transparent px-4 py-4 font-mono text-[12.5px] leading-6 text-[#f7f1dd] caret-sunny outline-none placeholder:text-cream/25 sm:text-[13px]"
        />
      </div>

      <div
        className={`flex gap-3 border-t border-white/10 bg-black/[0.12] px-4 py-2.5 ${
          showErrorList
            ? "items-start"
            : "min-h-11 items-center justify-between"
        }`}
      >
        {errors.length ? (
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setErrorsOpen((open) => !open)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && showErrorList) {
                  event.preventDefault();
                  setErrorsOpen(false);
                }
              }}
              aria-expanded={showErrorList}
              aria-controls={errorListId}
              className="group flex w-full items-start gap-2 rounded-md text-left text-[11px] leading-4 text-sunny/95 transition-colors hover:text-sunny focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny/60"
              title={showErrorList ? "Hide CSS issues" : "Show all CSS issues"}
            >
              <AlertCircle className="mt-0.5 shrink-0" size={13} />
              <span
                aria-live="polite"
                className={`min-w-0 flex-1 ${showErrorList ? "" : "truncate"}`}
              >
                {showErrorList
                  ? `${errors.length} CSS issue${errors.length === 1 ? "" : "s"}`
                  : errors[0]}
                {!showErrorList && errors.length > 1
                  ? ` (+${errors.length - 1} more)`
                  : ""}
              </span>
              <ChevronDown
                aria-hidden="true"
                size={13}
                strokeWidth={2.6}
                className={`mt-0.5 shrink-0 text-sunny/55 transition-transform duration-200 group-hover:text-sunny ${
                  showErrorList ? "rotate-180" : ""
                }`}
              />
            </button>

            {showErrorList ? (
              <ul
                id={errorListId}
                className="editor-error-list mt-2 max-h-28 space-y-1 overflow-y-auto pb-1 pr-1 pl-[21px] text-[11px] leading-4 text-sunny/80"
              >
                {errors.map((error, index) => (
                  <li key={`${index}-${error}`} className="flex gap-1.5">
                    <span className="shrink-0 font-mono text-[10px] text-sunny/40">
                      {index + 1}.
                    </span>
                    <span className="min-w-0">{error}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-cream/30">
            <span className="h-1.5 w-1.5 rounded-full bg-mint/70" />
            Styles apply as you type
          </p>
        )}
        <span
          className="hidden shrink-0 rounded-md border border-white/10 px-1.5 py-1 font-mono text-[9px] text-cream/30 sm:block"
          title="Check pond"
        >
          Ctrl + Enter
        </span>
      </div>
    </div>
  );
}
