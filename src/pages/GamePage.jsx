import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
} from "lucide-react";
import AppHeader from "../components/AppHeader";
import CodeEditor from "../components/CodeEditor";
import LevelCard from "../components/LevelCard";
import PageFooter from "../components/PageFooter";
import Pond from "../components/Pond";
import SuccessOverlay from "../components/SuccessOverlay";
import {
  LEVELS,
  STAGE_SIZE,
  TOTAL_LEVELS,
  firstLevelIndexOfStage,
  getStageOfLevel,
  nextStageOf,
  solutionSnippet,
} from "../data/levels";
import { parsePondCss } from "../lib/css";
import { failedChecks } from "../lib/gameChecks";

export default function GamePage({
  levelIndex,
  onLevelChange,
  solved,
  onSolve,
  drafts,
  onDraftChange,
  onExitToMenu,
  onHelp,
  onSettings,
  onReset,
  helpOpen,
  settingsOpen,
  nightMode,
}) {
  const level = LEVELS[levelIndex];
  const stage = getStageOfLevel(level);

  const [code, setCode] = useState(
    drafts[level.id] ?? level.starter,
  );
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [peeking, setPeeking] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [inspectingGrid, setInspectingGrid] = useState(false);
  const [inspectingFlex, setInspectingFlex] = useState(false);
  const [spaceHighlight, setSpaceHighlight] = useState(null);

  const frogRefs = useRef({});
  const targetRefs = useRef({});
  const editorRef = useRef(null);
  const shakeTimer = useRef(null);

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
    setInspecting(false);
    setInspectingGrid(false);
    setInspectingFlex(false);
    setSpaceHighlight(null);
    // The draft lookup is intentionally only tied to the level change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelIndex]);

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

    if (helpOpen || settingsOpen || showSuccess) {
      setPeeking(false);
      setInspecting(false);
      setInspectingGrid(false);
      setInspectingFlex(false);
    }

    function handleKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.repeat || isTyping(event.target)) return;
      if (helpOpen || settingsOpen || showSuccess) return;

      const key = event.key.toLowerCase();
      if (key === "escape") {
        event.preventDefault();
        editorRef.current?.focus();
      } else if (key === "p") {
        event.preventDefault();
        setPeeking(true);
      } else if (key === "i") {
        event.preventDefault();
        setInspecting(true);
      } else if (key === "g") {
        event.preventDefault();
        setInspectingGrid(true);
      } else if (key === "f") {
        event.preventDefault();
        setInspectingFlex(true);
      } else if (key === "a") {
        event.preventDefault();
        setSpaceHighlight((current) => (current === "all" ? null : "all"));
      }
    }

    function release() {
      setPeeking(false);
      setInspecting(false);
      setInspectingGrid(false);
      setInspectingFlex(false);
    }

    function handleKeyUp(event) {
      const key = event.key.toLowerCase();
      if (key === "p") setPeeking(false);
      else if (key === "i") setInspecting(false);
      else if (key === "g") setInspectingGrid(false);
      else if (key === "f") setInspectingFlex(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", release);
    };
  }, [helpOpen, settingsOpen, showSuccess]);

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
    onDraftChange(level.id, nextCode);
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
      onSolve(level.id);
      setInspecting(false);
      setInspectingGrid(false);
      setInspectingFlex(false);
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

    setShowSuccess(false);
    onLevelChange(nextIndex);

    if (window.scrollY > 420) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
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
      onReset(false);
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

  const isFinal = levelIndex === TOTAL_LEVELS - 1;
  const isStageFinal = level.stageLevel === STAGE_SIZE;
  const upcomingStage = nextStageOf(level.stage);

  return (
    <>
      <AppHeader
        onHelp={onHelp}
        onSettings={onSettings}
        onBack={onExitToMenu}
        solvedCount={solved.size}
        nightMode={nightMode}
      />

      <main className="mx-auto w-full max-w-[1320px] px-4 pb-14 sm:px-6 lg:px-8">
        <div className="grid items-start gap-5 min-[940px]:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] xl:gap-7">
          <div className="flex min-w-0 flex-col gap-4">
            <LevelCard
              level={level}
              showHint={showHint}
              onToggleHint={() => setShowHint((current) => !current)}
              attempts={attempts}
              onReveal={revealSolution}
              spaceHighlight={spaceHighlight}
              onToggleSpace={(color) =>
                setSpaceHighlight((current) => (current === color ? null : color))
              }
              onToggleAll={() =>
                setSpaceHighlight((current) => (current === "all" ? null : "all"))
              }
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
                inputRef={editorRef}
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
                  className="btn-primary group inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-[12px] font-extrabold tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny focus-visible:ring-offset-2 focus-visible:ring-offset-parchment"
                >
                  <Check size={17} strokeWidth={3} />
                  Check pond
                  <span className="ml-1 hidden rounded-md border border-cream/20 bg-black/10 px-1.5 py-1 font-mono text-[8px] font-normal text-cream/50 sm:inline">
                    Ctrl + Enter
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
                  disabled={isFinal}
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
                        ? "border-coral/30 bg-coral/[0.09] text-coral-ink"
                        : "border-moss/20 bg-mint/[0.16] text-moss-ink"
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
              inspecting={inspecting}
              onInspectStart={() => setInspecting(true)}
              onInspectEnd={() => setInspecting(false)}
              inspectingGrid={inspectingGrid}
              onGridStart={() => setInspectingGrid(true)}
              onGridEnd={() => setInspectingGrid(false)}
              inspectingFlex={inspectingFlex}
              onFlexStart={() => setInspectingFlex(true)}
              onFlexEnd={() => setInspectingFlex(false)}
              spaceHighlight={spaceHighlight}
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

      <PageFooter />
    </>
  );
}
