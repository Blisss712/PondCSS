import basics from "./stages/01-basics.js";
import flexbox from "./stages/02-flexbox.js";
import grid from "./stages/03-grid.js";
import capstone from "./stages/04-capstone.js";

export const FROG_COLORS = {
  coral: {
    label: "Coral",
    base: "#f17d69",
    deep: "#b84e41",
    tint: "#ffd8cf",
    glow: "#ff9d89",
  },
  sunny: {
    label: "Sunny",
    base: "#f2c34f",
    deep: "#a97a1e",
    tint: "#ffedb9",
    glow: "#ffdb7d",
  },
  mint: {
    label: "Mint",
    base: "#6fcaa2",
    deep: "#2d8865",
    tint: "#c8f4df",
    glow: "#8ce4bd",
  },
  sky: {
    label: "Sky",
    base: "#6aafe8",
    deep: "#2e6b9f",
    tint: "#cde9ff",
    glow: "#93cbff",
  },
  plum: {
    label: "Plum",
    base: "#ab8cf2",
    deep: "#674aa5",
    tint: "#e7dbff",
    glow: "#c6adff",
  },
  moss: {
    label: "Moss",
    base: "#96c65a",
    deep: "#5d862f",
    tint: "#e4f4c5",
    glow: "#b8e477",
  },
};

export const BASE_POND_STYLE = {
  display: "flex",
  flexDirection: "row",
  flexWrap: "nowrap",
  justifyContent: "flex-start",
  alignItems: "flex-start",
  alignContent: "flex-start",
};

const stageDefinitions = [
  {
    id: 1,
    key: "foundations",
    name: "Foundations",
    tagline: "Box model, sizes & CSS basics",
    summary:
      "You can size a box, shape its padding and border, move it, and paint it. That is the foundation every layout stands on.",
    accent: "coral",
    levels: basics,
  },
  {
    id: 2,
    key: "flexbox",
    name: "Flexbox",
    tagline: "Rows, columns, wrapping & alignment",
    summary:
      "You can place, reverse, wrap, reorder, and align flex items on both axes — and map every move to a Tailwind utility.",
    accent: "mint",
    levels: flexbox,
  },
  {
    id: 3,
    key: "grid",
    name: "Grid",
    tagline: "Tracks, spans & two-dimensional placement",
    summary:
      "You can define tracks, place items by line or area, span cells, and align every frog inside its own cell.",
    accent: "sky",
    levels: grid,
  },
  {
    id: 4,
    key: "capstone",
    name: "Capstone",
    tagline: "Mix box model, flex & grid",
    summary:
      "You combined sizing, spacing, flexbox, grid, and visual styles into complete little layouts. That is real CSS work.",
    accent: "plum",
    levels: capstone,
  },
];

function isRecordEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function sharedItemStyle(level) {
  const entries = Object.values(level.solution.items ?? {});
  if (entries.length < 2) return null;
  return entries.every((style) => isRecordEqual(style, entries[0]))
    ? entries[0]
    : null;
}

function makeStarter(level) {
  const display = level.solution.pond?.display ?? "flex";
  const blocks = [
    `#pond {\n  display: ${display};\n  /* add your container rules */\n}`,
  ];

  const shared = sharedItemStyle(level);
  if (shared) {
    blocks.push(".frog {\n  /* style every frog */\n}");
  } else {
    for (const color of Object.keys(level.solution.items ?? {})) {
      blocks.push(`.frog-${color} {\n  /* style this frog */\n}`);
    }
  }

  return blocks.join("\n\n");
}

let nextId = 1;

export const STAGES = stageDefinitions.map((stage, stageIndex) => {
  const number = stageIndex + 1;
  const levels = stage.levels.map((level, levelIndex) => {
    const id = nextId;
    nextId += 1;
    const itemColors = Object.keys(level.solution.items ?? {});

    return {
      ...level,
      id,
      stage: number,
      stageLevel: levelIndex + 1,
      stageName: stage.name,
      stageAccent: stage.accent,
      starter: makeStarter(level),
      itemColors,
      itemSelectors: itemColors.map((color) => `frog-${color}`),
    };
  });

  return { ...stage, number, levels };
});

export const LEVELS = STAGES.flatMap((stage) => stage.levels);
export const TOTAL_LEVELS = LEVELS.length;
export const TOTAL_STAGES = STAGES.length;
export const STAGE_SIZE = 15;

export function getLevel(index) {
  return LEVELS[Math.max(0, Math.min(index, LEVELS.length - 1))];
}

export function getStage(stageId) {
  return STAGES.find((stage) => stage.id === stageId) ?? STAGES[0];
}

export function getStageOfLevel(level) {
  return getStage(level.stage);
}

export function levelIndexOfId(id) {
  return LEVELS.findIndex((level) => level.id === id);
}

export function firstLevelIndexOfStage(stageId) {
  const stage = getStage(stageId);
  return levelIndexOfId(stage.levels[0].id);
}

export function nextStageOf(stageId) {
  return STAGES.find((stage) => stage.id === stageId + 1) ?? null;
}

export function isStageComplete(stage, solved) {
  return stage.levels.every((level) => solved.has(level.id));
}

export function isStageUnlocked(stageId, solved) {
  if (stageId <= 1) return true;
  const previous = getStage(stageId - 1);
  return isStageComplete(previous, solved);
}

export function isLevelUnlocked(level, solved) {
  if (solved.has(level.id)) return true;
  if (level.stageLevel === 1) {
    return isStageUnlocked(level.stage, solved);
  }
  const previous = LEVELS[levelIndexOfId(level.id) - 1];
  return previous ? solved.has(previous.id) : false;
}

export function stageProgress(stage, solved) {
  return stage.levels.filter((level) => solved.has(level.id)).length;
}

export function colorFor(key) {
  return FROG_COLORS[key] ?? FROG_COLORS.coral;
}

export function toCssProperty(camel) {
  return camel.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

export function solutionSnippet(level) {
  const pond = { ...(level.solution.pond ?? {}) };
  if (!pond.display) pond.display = "flex";
  const pondEntries = [
    ["display", pond.display],
    ...Object.entries(pond).filter(([key]) => key !== "display"),
  ];

  const blocks = [
    `#pond {\n${pondEntries
      .map(([key, value]) => `  ${toCssProperty(key)}: ${value};`)
      .join("\n")}\n}`,
  ];

  const shared = sharedItemStyle(level);
  if (shared) {
    blocks.push(
      `.frog {\n${Object.entries(shared)
        .map(([key, value]) => `  ${toCssProperty(key)}: ${value};`)
        .join("\n")}\n}`,
    );
  } else {
    for (const [color, styles] of Object.entries(level.solution.items ?? {})) {
      blocks.push(
        `.frog-${color} {\n${Object.entries(styles)
          .map(([key, value]) => `  ${toCssProperty(key)}: ${value};`)
          .join("\n")}\n}`,
      );
    }
  }

  return blocks.join("\n\n");
}

export function makeConfetti(count = 26) {
  const palette = [
    "#f2c34f",
    "#f17d69",
    "#6fcaa2",
    "#6aafe8",
    "#ab8cf2",
    "#fff7de",
  ];

  return Array.from({ length: count }, (_, index) => ({
    id: index,
    left: `${Math.round(4 + Math.random() * 92)}%`,
    delay: `${Math.random() * 0.55}s`,
    duration: `${(1.9 + Math.random() * 1.2).toFixed(2)}s`,
    rotate: `${Math.round(-80 + Math.random() * 160)}deg`,
    color: palette[Math.floor(Math.random() * palette.length)],
    width: `${Math.round(5 + Math.random() * 5)}px`,
    height: `${Math.round(9 + Math.random() * 8)}px`,
    round: Math.random() > 0.65,
  }));
}
