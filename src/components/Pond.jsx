import { BASE_POND_STYLE, colorFor } from "../data/levels";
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
  children,
}) {
  const targetPondStyle = { ...BASE_POND_STYLE, ...(level.solution.pond ?? {}) };
  const playerPondStyle = { ...BASE_POND_STYLE, ...(parsed.container ?? {}) };
  const stageStyle = {
    maxWidth: level.stageWidth ? `${level.stageWidth}px` : undefined,
    "--pond-item-size": level.itemSize ? `${level.itemSize}px` : undefined,
  };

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

        <div className="hidden items-center gap-2 text-[10px] font-semibold text-cream/40 sm:flex">
          <span className="target-legend-ring" aria-hidden="true" />
          Match the dashed pads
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
              style={targetPondStyle}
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
                    style={level.solution.items?.[color] ?? undefined}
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
              {level.colors.map((color, index) => (
                <div
                  key={color}
                  ref={register(frogRefs, color)}
                  className={`pond-item frog-item frog-${color}`}
                  style={{
                    ...(parsed.items?.[color] ?? {}),
                    "--bob-delay": `${index * -0.65}s`,
                    "--bob-duration": `${4 + (index % 3) * 0.55}s`,
                  }}
                  role="img"
                  aria-label={`${colorFor(color).label} frog`}
                >
                  <div className="lily-pad" aria-hidden="true">
                    <svg viewBox="0 0 100 60" className="h-full w-full">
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

                  <div className="frog-sprite" aria-hidden="true">
                    <div className="frog-bob">
                      <Frog color={color} className="h-full w-full" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-16 bg-gradient-to-t from-[#062e2b]/45 to-transparent" />
      </div>

      {children}
    </section>
  );
}
