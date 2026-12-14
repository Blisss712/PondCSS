import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  HelpCircle,
  Lightbulb,
  Lock,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import CodeEditor from "./components/CodeEditor";
import Frog from "./components/Frog";
import HowToPlayModal from "./components/HowToPlayModal";
import InlineText from "./components/InlineText";
import Pond from "./components/Pond";
import SuccessOverlay from "./components/SuccessOverlay";
import {
  LEVELS,
  STAGE_SIZE,
  STAGES,
  TOTAL_LEVELS,
  TOTAL_STAGES,
  colorFor,
  firstLevelIndexOfStage,
  getStage,
  getStageOfLevel,
  isLevelUnlocked,
  isStageComplete,
  isStageUnlocked,
  levelIndexOfId,
  nextStageOf,
  solutionSnippet,
  stageProgress,
} from "./data/levels";
import { parsePondCss } from "./lib/css";

const STORAGE_KEY = "pondflex.save.v2";

function emptySave() {
  return { levelIndex: 0, solved: [], drafts: {} };
}

function loadSave() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptySave();
    const parsed = JSON.parse(raw);

    const solved = Array.isArray(parsed.solved)
      ? parsed.solved.filter(
          (id) => Number.isInteger(id) && id >= 1 && id <= TOTAL_LEVELS,
        )
      : [];

    const drafts =
      parsed.drafts && typeof parsed.drafts === "object"
        ? Object.fromEntries(
            Object.entries(parsed.drafts).filter(
              ([, value]) => typeof value === "string",
            ),
          )
        : {};

    const levelIndex =
      Number.isInteger(parsed.levelIndex) &&
      parsed.levelIndex >= 0 &&
      parsed.levelIndex < TOTAL_LEVELS
        ? parsed.levelIndex
        : 0;

    return { levelIndex, solved, drafts };
  } catch {
    return emptySave();
  }
}

function StageMap({ levelIndex, solved, onSelectStage, onSelectLevel }) {
  const activeLevel = LEVELS[levelIndex];

  return (
    <section aria-label="Course map" className="mb-5">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-ink/30">
          Your trail
        </span>
        <span className="font-mono text-[10px] font-semibold text-ink/35">
          {solved.size}/{TOTAL_LEVELS}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STAGES.map((stage) => {
          const unlocked = isStageUnlocked(stage.id, solved);
          const complete = isStageComplete(stage, solved);
          const active = stage.id === activeLevel.stage;
          const done = stageProgress(stage, solved);

          return (
            <div
              key={stage.id}
              className={`rounded-2xl border p-2.5 transition ${
                active
                  ? "border-moss/35 bg-parchment shadow-[0_10px_24px_-18px_rgba(22,58,45,0.6)]"
                  : "border-ink/10 bg-parchment/55"
              } ${unlocked ? "" : "opacity-60"}`}
            >
              <button
                type="button"
                onClick={() => onSelectStage(stage.id)}
                disabled={!unlocked}
                className={`flex w-full items-start justify-between gap-2 text-left ${
                  unlocked ? "cursor-pointer" : "cursor-not-allowed"
                }`}
                title={
                  unlocked
                    ? `Go to ${stage.name}`
                    : "Clear the previous stage to unlock"
                }
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5">
                    <span className="font-mono text-[8px] font-bold text-ink/30">
                      0{stage.id}
                    </span>
                    <span
                      className={`truncate text-[11px] font-extrabold ${
                        active ? "text-ink" : "text-ink/60"
                      }`}
                    >
                      {stage.name}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-[8.5px] font-semibold text-ink/35">
                    {stage.tagline}
                  </span>
                </span>
                {complete ? (
                  <Check
                    size={12}
                    className="mt-0.5 shrink-0 text-moss"
                    strokeWidth={3}
                  />
                ) : !unlocked ? (
                  <Lock
                    size={11}
                    className="mt-0.5 shrink-0 text-ink/30"
                    strokeWidth={2.5}
                  />
                ) : (
                  <span className="mt-0.5 shrink-0 font-mono text-[8px] font-semibold text-ink/30">
                    {done}/{STAGE_SIZE}
                  </span>
                )}
              </button>

              <div className="mt-2 flex items-center gap-1">
                {stage.levels.map((level) => {
                  const levelUnlocked = isLevelUnlocked(level, solved);
                  const levelDone = solved.has(level.id);
                  const current = level.id === activeLevel.id;

                  return (
                    <button
                      key={level.id}
                      type="button"
                      disabled={!levelUnlocked}
                      onClick={() => onSelectLevel(level.id)}
                      className={`group flex h-3 flex-1 items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-moss/50 ${
                        levelUnlocked ? "cursor-pointer" : "cursor-not-allowed"
                      }`}
                      aria-label={
                        levelDone
                          ? `Stage ${stage.id}, level ${level.stageLevel}, cleared`
                          : levelUnlocked
                            ? `Go to stage ${stage.id}, level ${level.stageLevel}`
                            : `Stage ${stage.id}, level ${level.stageLevel}, locked`
                      }
                      aria-current={current ? "step" : undefined}
                      title={
                        !levelUnlocked
                          ? "Clear the previous level to unlock"
                          : `Stage ${stage.id}, level ${level.stageLevel}: ${level.title}`
                      }
                    >
                      <span
                        className={`block w-full rounded-full transition-all duration-300 ${
                          current
                            ? "h-2 bg-sunny shadow-[0_0_0_2px_rgba(242,195,79,0.18)]"
                            : levelDone
                              ? "h-1.5 bg-moss"
                              : levelUnlocked
                                ? "h-1.5 bg-ink/15 group-hover:bg-ink/30"
                                : "h-1.5 bg-ink/[0.06]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Header({ onHelp, onReset, solvedCount }) {
  return (
    <header className="relative z-30">
      <div className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 px-4 pb-3 pt-4 sm:px-6 sm:pb-4 sm:pt-5 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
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
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink/10 bg-parchment/70 px-3 text-[11px] font-extrabold text-ink/60 transition hover:border-ink/20 hover:bg-parchment hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss/60 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            <HelpCircle size={16} strokeWidth={2.4} />
            <span className="hidden sm:inline">How to play</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10 bg-parchment/70 text-ink/35 transition hover:border-coral/30 hover:bg-coral/10 hover:text-coral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral/50 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
            aria-label="Reset all progress"
            title="Reset all progress"
          >
            <RotateCcw size={15} strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </header>
  );
}

function LevelCard({
  level,
  showHint,
  onToggleHint,
  attempts,
  onReveal,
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
          <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
            {level.colors.map((color) => (
              <span
                key={color}
                className="h-2.5 w-2.5 rounded-full border border-white/60 shadow-sm"
                style={{ backgroundColor: colorFor(color).base }}
              />
            ))}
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
                ? "border-sunny/50 bg-sunny/20 text-[#7d5a15]"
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
                className="mt-0.5 shrink-0 text-[#a77a17]"
                strokeWidth={2.4}
              />
              <div className="min-w-0">
                <p className="text-[11.5px] font-medium leading-5 text-[#6f5216]">
                  <InlineText text={level.hint} />
                </p>
                {attempts >= 2 && (
                  <button
                    type="button"
                    onClick={onReveal}
                    className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-extrabold text-[#7a5b17] underline decoration-[#a77a17]/35 underline-offset-2 transition hover:text-ink"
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

function computedColor(value) {
  const probe = document.createElement("span");
  probe.style.color = value;
  probe.style.position = "absolute";
  probe.style.opacity = "0";
  document.body.appendChild(probe);
  const result = window.getComputedStyle(probe).color;
  probe.remove();
  return result;
}

function computedTransform(value) {
  const probe = document.createElement("div");
  probe.style.transform = value;
  probe.style.position = "absolute";
  probe.style.opacity = "0";
  document.body.appendChild(probe);
  const result = window.getComputedStyle(probe).transform;
  probe.remove();
  return result;
}

function matrixValues(value) {
  if (!value || value === "none") return null;
  const match = String(value).match(/matrix(?:3d)?\(([^)]+)\)/);
  return match
    ? match[1].split(",").map((number) => Number.parseFloat(number.trim()))
    : null;
}

function matricesMatch(actual, expected) {
  const a = matrixValues(actual);
  const b = matrixValues(expected);
  if (!a || !b || a.length !== b.length) return false;
  return a.every((value, index) => Math.abs(value - b[index]) < 0.002);
}

function radiusPx(value, rect) {
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number)) return null;
  if (String(value).includes("%")) {
    return (number / 100) * Math.min(rect.width, rect.height);
  }
  return number;
}

function verifyCheck(element, check) {
  const computed = window.getComputedStyle(element);
  const actual = computed.getPropertyValue(check.property).trim();
  const tolerance = check.tolerance ?? 1;

  if (check.kind === "color") {
    return actual === computedColor(check.expected);
  }
  if (check.kind === "number") {
    return (
      Math.abs(Number.parseFloat(actual) - Number(check.expected)) <= tolerance
    );
  }
  if (check.kind === "length") {
    return (
      Math.abs(
        Number.parseFloat(actual) - Number.parseFloat(check.expected),
      ) <= tolerance
    );
  }
  if (check.kind === "radius") {
    const rect = element.getBoundingClientRect();
    const a = radiusPx(actual, rect);
    const b = radiusPx(check.expected, rect);
    return a != null && b != null && Math.abs(a - b) <= 1.5;
  }
  if (check.kind === "shadow") {
    if (!actual || actual === "none") return false;
    if (!check.minBlur) return true;
    const lengths = (actual.match(/-?\d*\.?\d+px/g) ?? []).map((length) =>
      Number.parseFloat(length),
    );
    return lengths.some((length) => Math.abs(length) >= check.minBlur);
  }
  if (check.kind === "transform") {
    return matricesMatch(actual, computedTransform(check.expected));
  }
  return actual.toLowerCase() === String(check.expected).toLowerCase();
}

function failedChecks(level) {
  const failures = [];

  for (const check of level.checks ?? []) {
    const element = document.querySelector(check.selector);
    if (!element) {
      failures.push(check.label ?? `Couldn't find ${check.selector}.`);
      continue;
    }
    if (!verifyCheck(element, check)) {
      failures.push(
        check.label ?? `${check.property} should be ${check.expected}.`,
      );
    }
  }

  return failures;
}

export default function App() {
  const [initial] = useState(() => {
    const saved = loadSave();
    const solvedSet = new Set(saved.solved);
    const safeIndex = isLevelUnlocked(LEVELS[saved.levelIndex], solvedSet)
      ? saved.levelIndex
      : 0;
    return { ...saved, solved: solvedSet, levelIndex: safeIndex };
  });

  const [levelIndex, setLevelIndex] = useState(initial.levelIndex);
  const [solved, setSolved] = useState(initial.solved);
  const [drafts, setDrafts] = useState(initial.drafts);
  const [code, setCode] = useState(
    initial.drafts[LEVELS[initial.levelIndex].id] ??
      LEVELS[initial.levelIndex].starter,
  );
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [peeking, setPeeking] = useState(false);

  const frogRefs = useRef({});
  const targetRefs = useRef({});
  const shakeTimer = useRef(null);

  const level = LEVELS[levelIndex];
  const stage = getStageOfLevel(level);
  const parsed = useMemo(() => parsePondCss(code), [code]);

  useEffect(() => {
    document.title = `S${level.stage}·L${String(level.stageLevel).padStart(2, "0")} ${level.title} — Pondflex`;
  }, [level]);

  useEffect(() => {
    setCode(drafts[level.id] ?? level.starter);
    setShowHint(false);
    setAttempts(0);
    setFeedback(null);
    setShowSuccess(false);
    setShaking(false);
    setPeeking(false);
    // The draft lookup is intentionally only tied to the level change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelIndex]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          levelIndex,
          solved: [...solved].sort((a, b) => a - b),
          drafts,
        }),
      );
    } catch {
      // Progress still works for this session if storage is unavailable.
    }
  }, [levelIndex, solved, drafts]);

  useEffect(
    () => () => {
      if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
    },
    [],
  );

  useEffect(() => {
    function isTyping(target) {
      return (
        target instanceof HTMLElement &&
        (target.tagName === "TEXTAREA" ||
          target.tagName === "INPUT" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      );
    }

    function handleKeyDown(event) {
      if (event.key.toLowerCase() !== "p") return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.repeat || isTyping(event.target)) return;
      if (showHelp || showSuccess) return;
      event.preventDefault();
      setPeeking(true);
    }

    function release() {
      setPeeking(false);
    }

    function handleKeyUp(event) {
      if (event.key.toLowerCase() !== "p") return;
      release();
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", release);
    };
  }, [showHelp, showSuccess]);

  useEffect(() => {
    if (!peeking) return undefined;

    function release() {
      setPeeking(false);
    }

    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, [peeking]);

  function updateCode(nextCode) {
    setCode(nextCode);
    setDrafts((current) => ({ ...current, [level.id]: nextCode }));
  }

  function triggerShake() {
    if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
    setShaking(false);
    window.requestAnimationFrame(() => {
      setShaking(true);
      shakeTimer.current = window.setTimeout(() => setShaking(false), 480);
    });
  }

  function checkPond() {
    if (peeking) {
      setPeeking(false);
      setFeedback({
        tone: "info",
        message:
          "You were peeking at the finished pond. Your own CSS is back — check it when you're ready.",
      });
      return;
    }

    if (parsed.errors.length) {
      setFeedback({
        tone: "error",
        message: `A CSS fix first: ${parsed.errors[0]}`,
      });
      return;
    }

    const tolerance = 9;
    let matched = 0;
    let sized = 0;

    for (const color of level.colors) {
      const frog = frogRefs.current[color];
      const target = targetRefs.current[color];
      if (!frog || !target) continue;

      const frogBox = frog.getBoundingClientRect();
      const targetBox = target.getBoundingClientRect();
      const dx =
        frogBox.left + frogBox.width / 2 - (targetBox.left + targetBox.width / 2);
      const dy =
        frogBox.top +
        frogBox.height / 2 -
        (targetBox.top + targetBox.height / 2);

      if (Math.hypot(dx, dy) <= tolerance) matched += 1;

      if (
        level.matchSize &&
        Math.abs(frogBox.width - targetBox.width) <= 3 &&
        Math.abs(frogBox.height - targetBox.height) <= 3
      ) {
        sized += 1;
      }
    }

    const styleFailures = failedChecks(level);
    const sizeOk = !level.matchSize || sized === level.colors.length;

    if (
      matched === level.colors.length &&
      sizeOk &&
      styleFailures.length === 0
    ) {
      setFeedback(null);
      setSolved((current) => {
        if (current.has(level.id)) return current;
        const next = new Set(current);
        next.add(level.id);
        return next;
      });
      setShowSuccess(true);
      return;
    }

    let message;
    if (matched < level.colors.length) {
      message =
        matched > 0
          ? `Close! ${matched} of ${level.colors.length} frogs found their pads. Keep adjusting.`
          : "No frogs have landed yet. Re-read the hint, then try a different value.";
    } else if (!sizeOk) {
      message =
        "Every frog found a pad, but the lily sizes don't match the ghost yet. Check width, height, padding, and border.";
    } else {
      message = `Almost! ${styleFailures[0]}`;
    }

    setAttempts((current) => current + 1);
    setFeedback({ tone: "error", message });
    triggerShake();
  }

  function goToLevel(nextIndex) {
    if (nextIndex < 0 || nextIndex >= TOTAL_LEVELS) return;
    if (
      !isLevelUnlocked(LEVELS[nextIndex], solved) &&
      nextIndex !== levelIndex
    ) {
      return;
    }

    setShowSuccess(false);
    setLevelIndex(nextIndex);

    if (window.scrollY > 420) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function selectStage(stageId) {
    if (!isStageUnlocked(stageId, solved)) return;
    const targetStage = getStage(stageId);
    const targetLevel =
      targetStage.levels.find((entry) => !solved.has(entry.id)) ??
      targetStage.levels[0];
    goToLevel(levelIndexOfId(targetLevel.id));
  }

  function selectLevel(levelId) {
    goToLevel(levelIndexOfId(levelId));
  }

  function resetGame(confirmFirst = true) {
    if (
      confirmFirst &&
      !window.confirm(
        "Start over? This clears your cleared ponds and saved CSS from this browser.",
      )
    ) {
      return;
    }

    if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
    setSolved(new Set());
    setDrafts({});
    setLevelIndex(0);
    setCode(LEVELS[0].starter);
    setShowHint(false);
    setAttempts(0);
    setFeedback(null);
    setShowSuccess(false);
    setShowHelp(false);
    setShaking(false);
    setPeeking(false);
  }

  function revealSolution() {
    const snippet = solutionSnippet(level);
    updateCode(snippet);
    setFeedback({
      tone: "info",
      message: "The winning CSS is in the editor. Press Check pond to land it.",
    });
  }

  function handleSuccessPrimary() {
    if (levelIndex === TOTAL_LEVELS - 1) {
      resetGame(false);
      return;
    }

    if (level.stageLevel === STAGE_SIZE) {
      const upcoming = nextStageOf(level.stage);
      if (upcoming) {
        goToLevel(firstLevelIndexOfStage(upcoming.id));
        return;
      }
    }

    goToLevel(levelIndex + 1);
  }

  const nextUnlocked =
    levelIndex < TOTAL_LEVELS - 1 &&
    isLevelUnlocked(LEVELS[levelIndex + 1], solved);
  const isFinal = levelIndex === TOTAL_LEVELS - 1;
  const isStageFinal = level.stageLevel === STAGE_SIZE;
  const upcomingStage = nextStageOf(level.stage);

  return (
    <div className="min-h-dvh overflow-x-hidden text-ink">
      <Header
        onHelp={() => setShowHelp(true)}
        onReset={() => resetGame(true)}
        solvedCount={solved.size}
      />

      <main className="mx-auto w-full max-w-[1320px] px-4 pb-14 sm:px-6 lg:px-8">
        <StageMap
          levelIndex={levelIndex}
          solved={solved}
          onSelectStage={selectStage}
          onSelectLevel={selectLevel}
        />

        <div className="grid items-start gap-5 min-[940px]:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] xl:gap-7">
          <div className="flex min-w-0 flex-col gap-4">
            <LevelCard
              level={level}
              showHint={showHint}
              onToggleHint={() => setShowHint((current) => !current)}
              attempts={attempts}
              onReveal={revealSolution}
            />

            <section aria-labelledby="editor-heading">
              <div className="mb-2 flex items-center justify-between px-1">
                <h2
                  id="editor-heading"
                  className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink/40"
                >
                  <Code2 size={13} strokeWidth={2.5} />
                  Your CSS
                </h2>
                <span className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.13em] text-moss/55">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />
                  Auto-applied
                </span>
              </div>

              <CodeEditor
                code={code}
                onChange={updateCode}
                onSubmit={checkPond}
                onReset={() => {
                  updateCode(level.starter);
                  setFeedback(null);
                }}
                errors={parsed.errors}
              />

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={checkPond}
                  className="group inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#0c382e] bg-moss px-4 text-[12px] font-extrabold tracking-wide text-cream shadow-[0_4px_0_#0c382e] transition hover:-translate-y-0.5 hover:bg-[#347a5d] hover:shadow-[0_5px_0_#0c382e] active:translate-y-0 active:shadow-[0_2px_0_#0c382e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                >
                  <Check size={17} strokeWidth={3} />
                  Check pond
                  <span className="ml-1 hidden rounded-md border border-cream/20 bg-black/10 px-1.5 py-1 font-mono text-[8px] font-normal text-cream/50 sm:inline">
                    Ctrl / ⌘ + ↵
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => goToLevel(levelIndex - 1)}
                  disabled={levelIndex === 0}
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-ink/15 bg-parchment/70 text-ink/50 transition hover:border-ink/30 hover:bg-parchment hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss/50"
                  aria-label="Previous pond"
                >
                  <ChevronLeft size={19} strokeWidth={2.5} />
                </button>
                <button
                  type="button"
                  onClick={() => goToLevel(levelIndex + 1)}
                  disabled={!nextUnlocked}
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-ink/15 bg-parchment/70 text-ink/50 transition hover:border-ink/30 hover:bg-parchment hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-moss/50"
                  aria-label="Next pond"
                >
                  <ChevronRight size={19} strokeWidth={2.5} />
                </button>
              </div>

              <div aria-live="polite" className="min-h-[8px]">
                {feedback && (
                  <div
                    className={`mt-3 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-[11.5px] font-semibold leading-5 ${
                      feedback.tone === "error"
                        ? "border-coral/30 bg-coral/[0.09] text-[#8e4138]"
                        : "border-moss/20 bg-mint/[0.16] text-[#295d49]"
                    }`}
                  >
                    {feedback.tone === "error" ? (
                      <AlertCircle
                        size={15}
                        className="mt-0.5 shrink-0"
                        strokeWidth={2.4}
                      />
                    ) : (
                      <CheckCircle2
                        size={15}
                        className="mt-0.5 shrink-0"
                        strokeWidth={2.4}
                      />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="min-w-0 min-[940px]:sticky min-[940px]:top-5">
            <Pond
              level={level}
              parsed={parsed}
              frogRefs={frogRefs}
              targetRefs={targetRefs}
              shaking={shaking}
              peeking={peeking}
              onPeekStart={() => setPeeking(true)}
              onPeekEnd={() => setPeeking(false)}
            >
              {showSuccess && (
                <SuccessOverlay
                  level={level}
                  stage={stage}
                  nextStage={upcomingStage}
                  isFinal={isFinal}
                  isStageFinal={isStageFinal}
                  onPrimary={handleSuccessPrimary}
                  onSecondary={() => setShowSuccess(false)}
                />
              )}
            </Pond>

            <div className="mt-3 flex flex-col gap-2 px-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[10px] font-semibold text-ink/35">
                <code className="font-mono text-ink/55">#pond</code> is the
                container ·{" "}
                <code className="font-mono text-ink/55">
                  .frog-&lt;color&gt;
                </code>{" "}
                is one frog
              </p>
              <p className="flex items-center gap-1.5 text-[10px] font-semibold text-ink/30">
                <span className="h-1.5 w-1.5 rounded-full bg-moss/40" />
                Progress saves automatically
              </p>
            </div>
          </div>
        </div>
      </main>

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

      <HowToPlayModal open={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
}
