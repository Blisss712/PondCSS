import { useLayoutEffect, useState } from "react";
import { BASE_POND_STYLE, colorFor } from "../data/levels";
import { Eye, EyeOff, SquareDashedMousePointer } from "lucide-react";
import Frog from "./Frog";

function register(refs, key) {
  return (node) => {
    if (node) {
      refs.current[key] = node;
    } else {
      delete refs.current[key];
    }
  };
}

// Ghost pads should show where a frog lands, not how it will be painted.
// Keep geometry (sizing, spacing, placement, transforms) and drop decoration.
const NEUTRAL_SKIP = new Set([
  "background",
  "backgroundColor",
  "backgroundImage",
  "backgroundSize",
  "backgroundPosition",
  "backgroundRepeat",
  "backgroundClip",
  "backgroundOrigin",
  "opacity",
  "boxShadow",
  "borderRadius",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
  "outline",
  "outlineColor",
  "outlineOffset",
  "outlineStyle",
  "outlineWidth",
]);

function ghostItemStyle(style) {
  if (!style) return undefined;

  const ghost = {};
  for (const [property, value] of Object.entries(style)) {
    if (NEUTRAL_SKIP.has(property) || /color/i.test(property)) continue;
    ghost[property] = value;
  }
  // Borders still contribute to the target's size; only hide their paint.
  ghost.borderColor = "transparent";
  return ghost;
}

const SIDES = ["top", "right", "bottom", "left"];

// `auto` and other non-length values cannot go into calc(), so use 0px.
function asPx(value) {
  const amount = Number.parseFloat(value);
  return Number.isFinite(amount) ? `${amount}px` : "0px";
}

function lengthOf(value) {
  const amount = Number.parseFloat(value);
  return Number.isFinite(amount) ? amount : 0;
}

function readBoxMetrics(node) {
  const computed = window.getComputedStyle(node);
  const margins = [
    computed.marginTop,
    computed.marginRight,
    computed.marginBottom,
    computed.marginLeft,
  ];

  // The browser says "auto", not how much space the margin takes. Measure the
  // gap to the parent's content box so the inspector can paint that space.
  const autoSpace = { top: 0, right: 0, bottom: 0, left: 0 };
  const parent = node.parentElement;
  if (parent) {
    const parentStyle = window.getComputedStyle(parent);
    const parentRect = parent.getBoundingClientRect();
    const nodeRect = node.getBoundingClientRect();
    const contentLeft =
      parentRect.left +
      lengthOf(parentStyle.borderLeftWidth) +
      lengthOf(parentStyle.paddingLeft);
    const contentRight =
      parentRect.right -
      lengthOf(parentStyle.borderRightWidth) -
      lengthOf(parentStyle.paddingRight);
    const contentTop =
      parentRect.top +
      lengthOf(parentStyle.borderTopWidth) +
      lengthOf(parentStyle.paddingTop);
    const contentBottom =
      parentRect.bottom -
      lengthOf(parentStyle.borderBottomWidth) -
      lengthOf(parentStyle.paddingBottom);

    autoSpace.left = Math.max(0, nodeRect.left - contentLeft);
    autoSpace.right = Math.max(0, contentRight - nodeRect.right);
    autoSpace.top = Math.max(0, nodeRect.top - contentTop);
    autoSpace.bottom = Math.max(0, contentBottom - nodeRect.bottom);
  }

  // Chrome reports the used pixels of a flex auto margin, so read the declared
  // value from the inline style the game applies.
  const declared = [
    node.style.marginTop,
    node.style.marginRight,
    node.style.marginBottom,
    node.style.marginLeft,
  ];

  const auto = {};
  const margin = margins.map((value, index) => {
    const side = SIDES[index];
    const usedPx = Number.parseFloat(value);
    const isAuto = value === "auto" || declared[index] === "auto";
    // Auto margins take the free space, so measure that space directly.
    const space = isAuto
      ? autoSpace[side]
      : Number.isFinite(usedPx)
        ? usedPx
        : 0;
    // A gap under a few pixels has no room for a readable "auto" tag.
    auto[side] = isAuto && space >= 8;
    return isAuto ? `${Math.round(space)}px` : asPx(value);
  });

  return {
    padding: [
      computed.paddingTop,
      computed.paddingRight,
      computed.paddingBottom,
      computed.paddingLeft,
    ].map(asPx),
    border: [
      computed.borderTopWidth,
      computed.borderRightWidth,
      computed.borderBottomWidth,
      computed.borderLeftWidth,
    ].map(asPx),
    margin,
    auto,
  };
}

function readContainerMetrics(node) {
  const computed = window.getComputedStyle(node);
  return {
    padding: [
      computed.paddingTop,
      computed.paddingRight,
      computed.paddingBottom,
      computed.paddingLeft,
    ].map(asPx),
  };
}

function boxModelStyle(metrics) {
  if (!metrics) return undefined;

  const [padTop, padRight, padBottom, padLeft] = metrics.padding;
  const [borderTop, borderRight, borderBottom, borderLeft] = metrics.border;
  const [marginTop, marginRight, marginBottom, marginLeft] = metrics.margin;

  return {
    "--bm-pad-top": padTop,
    "--bm-pad-right": padRight,
    "--bm-pad-bottom": padBottom,
    "--bm-pad-left": padLeft,
    "--bm-border-top": borderTop,
    "--bm-border-right": borderRight,
    "--bm-border-bottom": borderBottom,
    "--bm-border-left": borderLeft,
    "--bm-margin-top": marginTop,
    "--bm-margin-right": marginRight,
    "--bm-margin-bottom": marginBottom,
    "--bm-margin-left": marginLeft,
  };
}

function BoxModelOverlay({ metrics }) {
  const auto = metrics?.auto ?? {};
  return (
    <div className="box-model" style={boxModelStyle(metrics)} aria-hidden="true">
      <span className="box-model__band box-model__margin" />
      <span className="box-model__band box-model__border" />
      <span className="box-model__band box-model__padding" />
      <span className="box-model__band box-model__content" />
      {SIDES.map((side) =>
        auto[side] ? (
          <span key={side} className={`box-model__auto box-model__auto--${side}`}>
            auto
          </span>
        ) : null,
      )}
    </div>
  );
}

function ContainerBox({ metrics }) {
  if (!metrics) return null;
  const [padTop, padRight, padBottom, padLeft] = metrics.padding;

  return (
    <div
      className="pond-inspector-frame"
      style={{ top: padTop, right: padRight, bottom: padBottom, left: padLeft }}
      aria-hidden="true"
    >
      <span className="pond-inspector-frame__tag">#pond</span>
    </div>
  );
}

function PondDecor() {
  return (
    <>
      <svg
        viewBox="0 0 120 180"
        className="pointer-events-none absolute -bottom-3 -left-4 z-0 h-40 w-24 text-[#9ed3a1] opacity-[0.13]"
        aria-hidden="true"
      >
        <g fill="none" stroke="currentColor" strokeLinecap="round">
          <path d="M27 180C21 130 28 92 47 53" strokeWidth="2" />
          <path d="M47 180c-3-45 6-75 31-107" strokeWidth="2" />
          <path d="M7 180c2-31 1-58-5-89" strokeWidth="1.5" />
          <path d="M62 66c-14-2-19-10-22-21 13 2 20 9 22 21Z" strokeWidth="1.6" />
          <path d="M53 89c13-4 22-1 28 7-11 5-21 2-28-7Z" strokeWidth="1.6" />
        </g>
      </svg>

      <svg
        viewBox="0 0 120 160"
        className="pointer-events-none absolute -right-5 -top-2 z-0 h-36 w-24 text-[#c9e8cf] opacity-[0.1]"
        aria-hidden="true"
      >
        <g fill="none" stroke="currentColor" strokeLinecap="round">
          <path d="M47 160c5-37-2-67-20-95" strokeWidth="2" />
          <path d="M75 160c-2-30 6-55 24-78" strokeWidth="1.7" />
          <path d="M79 160c5-45 18-68 39-88" strokeWidth="1.4" />
          <path d="M25 74c-11-5-15-13-16-24 11 4 16 12 16 24Z" strokeWidth="1.5" />
          <path d="M94 95c12-4 20-1 26 7-11 4-20 1-26-7Z" strokeWidth="1.5" />
        </g>
      </svg>

      <div className="pointer-events-none absolute left-[18%] top-[24%] z-0 flex gap-2 opacity-30">
        <span className="h-1 w-1 rounded-full bg-[#b7efe3]" />
        <span className="mt-3 h-1.5 w-1.5 rounded-full bg-[#b7efe3]" />
        <span className="mt-1 h-0.5 w-0.5 rounded-full bg-[#b7efe3]" />
      </div>

      <div className="pointer-events-none absolute bottom-[22%] right-[17%] z-0 flex items-end gap-2 opacity-20">
        <span className="h-1 w-1 rounded-full bg-[#b7efe3]" />
        <span className="mb-4 h-1.5 w-1.5 rounded-full bg-[#b7efe3]" />
        <span className="mb-1 h-0.5 w-0.5 rounded-full bg-[#b7efe3]" />
      </div>
    </>
  );
}

export default function Pond({
  level,
  parsed,
  frogRefs,
  targetRefs,
  shaking = false,
  peeking = false,
  onPeekStart,
  onPeekEnd,
  inspecting = false,
  onInspectStart,
  onInspectEnd,
  children,
}) {
  const [boxMetrics, setBoxMetrics] = useState({});
  const [containerMetrics, setContainerMetrics] = useState(null);

  const targetPondStyle = { ...BASE_POND_STYLE, ...(level.solution.pond ?? {}) };
  const playerPondStyle = {
    ...BASE_POND_STYLE,
    ...(peeking ? level.solution.pond ?? {} : parsed.container ?? {}),
  };
  const stageStyle = {
    maxWidth: level.stageWidth ? `${level.stageWidth}px` : undefined,
    "--pond-item-size": level.itemSize ? `${level.itemSize}px` : undefined,
  };

  // The inspector paints the used box of each frog, so read the browser's
  // computed padding/border/margin instead of re-parsing the player's CSS.
  useLayoutEffect(() => {
    if (!inspecting) return undefined;

    const nodes = level.colors
      .map((color) => [color, frogRefs.current[color]])
      .filter(([, node]) => Boolean(node));
    const pondNode = nodes[0]?.[1].parentElement ?? null;

    function measure() {
      const next = {};
      for (const [color, node] of nodes) {
        next[color] = readBoxMetrics(node);
      }
      setBoxMetrics(next);
      if (pondNode) setContainerMetrics(readContainerMetrics(pondNode));
    }

    measure();

    const observer = new ResizeObserver(measure);
    for (const [, node] of nodes) observer.observe(node);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [inspecting, level.colors, parsed, peeking, frogRefs]);

  return (
    <section
      className="pond-shell relative overflow-hidden rounded-[30px] border border-[#092f2a]"
      aria-label={`Pond ${level.id}: ${level.title}`}
    >
      <div className="pond-topbar relative z-20 flex h-12 items-center justify-between gap-3 px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 rounded-md border border-cream/15 bg-cream/[0.06] px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-cream/55">
            Pond {String(level.id).padStart(2, "0")}
          </span>
          <span className="h-3 w-px shrink-0 bg-cream/15" />
          <span className="truncate text-[11px] font-semibold tracking-wide text-cream/55">
            {level.title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 text-[10px] font-semibold text-cream/40 sm:flex">
            <span className="target-legend-ring" aria-hidden="true" />
            Match the dashed pads
          </div>
          <button
            type="button"
            onPointerDown={(event) => {
              event.preventDefault();
              try {
                event.currentTarget.setPointerCapture?.(event.pointerId);
              } catch {
                // Synthetic pointers may not have an active capture target.
              }
              onInspectStart?.();
            }}
            onPointerUp={() => onInspectEnd?.()}
            onPointerCancel={() => onInspectEnd?.()}
            onLostPointerCapture={() => onInspectEnd?.()}
            onKeyDown={(event) => {
              if ((event.key === " " || event.key === "Enter") && !event.repeat) {
                event.preventDefault();
                onInspectStart?.();
              }
            }}
            onKeyUp={(event) => {
              if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                onInspectEnd?.();
              }
            }}
            onBlur={() => onInspectEnd?.()}
            onContextMenu={(event) => event.preventDefault()}
            aria-pressed={inspecting}
            aria-label="Hold to inspect the box model, the pond box and auto margins (or hold B)"
            title="Hold to inspect the box model, the pond box and auto margins (or hold B)"
            className={`inline-flex h-7 touch-none select-none items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 text-[9px] font-extrabold uppercase tracking-[0.13em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny/70 ${
              inspecting
                ? "border-sky/60 bg-sky/20 text-sky"
                : "border-cream/15 bg-cream/[0.06] text-cream/50 hover:border-cream/30 hover:text-cream/80"
            }`}
          >
            <SquareDashedMousePointer size={12} strokeWidth={2.6} />
            <span className="hidden sm:inline">
              {inspecting ? "Inspecting" : "Box model"}
            </span>
          </button>
          <button
            type="button"
            onPointerDown={(event) => {
              event.preventDefault();
              try {
                event.currentTarget.setPointerCapture?.(event.pointerId);
              } catch {
                // Synthetic pointers may not have an active capture target.
              }
              onPeekStart?.();
            }}
            onPointerUp={() => onPeekEnd?.()}
            onPointerCancel={() => onPeekEnd?.()}
            onLostPointerCapture={() => onPeekEnd?.()}
            onKeyDown={(event) => {
              if ((event.key === " " || event.key === "Enter") && !event.repeat) {
                event.preventDefault();
                onPeekStart?.();
              }
            }}
            onKeyUp={(event) => {
              if (event.key === " " || event.key === "Enter") {
                event.preventDefault();
                onPeekEnd?.();
              }
            }}
            onBlur={() => onPeekEnd?.()}
            onContextMenu={(event) => event.preventDefault()}
            aria-pressed={peeking}
            title="Hold to see the finished pond (or hold P)"
            className={`inline-flex h-7 touch-none select-none items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 text-[9px] font-extrabold uppercase tracking-[0.13em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunny/70 ${
              peeking
                ? "border-sunny/50 bg-sunny/20 text-sunny"
                : "border-cream/15 bg-cream/[0.06] text-cream/50 hover:border-cream/30 hover:text-cream/80"
            }`}
          >
            {peeking ? (
              <EyeOff size={12} strokeWidth={2.6} />
            ) : (
              <Eye size={12} strokeWidth={2.6} />
            )}
            {peeking ? "Finished pond" : "Hold to peek"}
          </button>
        </div>
      </div>

      <div className="pond-water relative flex-1">
        <PondDecor />

        <div className="absolute inset-0 z-10 p-4 sm:p-5 md:p-6">
          <div
            className={`pond-stage-wrap relative mx-auto h-full w-full ${
              shaking ? "pond-shake" : ""
            }`}
            style={stageStyle}
          >
            <div
              className="pond-layer absolute inset-0 z-10"
              style={{ ...targetPondStyle, opacity: peeking ? 0 : 1 }}
              aria-hidden="true"
            >
              {level.colors.map((color, index) => {
                const palette = colorFor(color);
                return (
                  <div
                    key={color}
                    ref={register(targetRefs, color)}
                    className={`pond-item target-item ${
                      level.showTargetBox ? "target-item--box" : ""
                    }`}
                    style={ghostItemStyle(level.solution.items?.[color])}
                  >
                    <div
                      className="target-pad"
                      style={{
                        borderColor: palette.base,
                        background: `radial-gradient(ellipse at 50% 55%, ${palette.glow}36, transparent 70%)`,
                        boxShadow: `0 0 26px -8px ${palette.glow}`,
                        animationDelay: `${index * -0.45}s`,
                      }}
                    >
                      <span
                        className="target-spark"
                        style={{
                          backgroundColor: palette.glow,
                          color: palette.glow,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              id="pond"
              className="pond-layer absolute inset-0 z-20"
              style={playerPondStyle}
              role="group"
              aria-label={`${level.colors.length} frogs in the pond`}
            >
              {inspecting && <ContainerBox metrics={containerMetrics} />}

              {level.colors.map((color, index) => (
                <div
                  key={color}
                  ref={register(frogRefs, color)}
                  className={`pond-item frog-item frog-${color}`}
                  style={{
                    ...((peeking
                      ? level.solution.items?.[color]
                      : parsed.items?.[color]) ?? {}),
                    "--bob-delay": `${index * -0.65}s`,
                    "--bob-duration": `${4 + (index % 3) * 0.55}s`,
                  }}
                  role="img"
                  aria-label={`${colorFor(color).label} frog`}
                >
                  <div className="lily-pad" aria-hidden="true">
                    <svg
                      viewBox="0 0 100 60"
                      preserveAspectRatio="none"
                      className="h-full w-full"
                    >
                      <defs>
                        <linearGradient
                          id={`pad-${color}`}
                          x1="50"
                          y1="4"
                          x2="50"
                          y2="58"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#6eb36c" />
                          <stop offset="1" stopColor="#397a55" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M50 31 42 5a49 27 0 1 0 16 0Z"
                        fill={`url(#pad-${color})`}
                        stroke="#8bd17c"
                        strokeOpacity="0.22"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M27 28c9 2 15 8 18 17M70 24c-6 4-9 9-10 16M50 32v14"
                        fill="none"
                        stroke="#b4e3a3"
                        strokeOpacity="0.22"
                        strokeLinecap="round"
                        strokeWidth="1.3"
                      />
                    </svg>
                  </div>

                  <div className="frog-content" aria-hidden="true">
                    <div className="frog-sprite">
                      <div className="frog-bob">
                        <Frog color={color} className="h-full w-full" />
                      </div>
                    </div>
                  </div>

                  {inspecting && <BoxModelOverlay metrics={boxMetrics[color]} />}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-16 bg-gradient-to-t from-[#062e2b]/45 to-transparent" />

        {peeking && (
          <div
            role="status"
            className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center px-4"
          >
            <span className="rounded-full border border-cream/20 bg-[#052b27]/80 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.16em] text-cream/80 shadow-lg backdrop-blur-sm">
              Showing the finished pond · release to return
            </span>
          </div>
        )}
      </div>

      {children}
    </section>
  );
}
