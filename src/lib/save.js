import { TOTAL_LEVELS } from "../data/levels";

export const STORAGE_KEY = "pondflex.save.v2";

export function emptySave() {
  return { levelIndex: 0, solved: [], drafts: {} };
}

export function loadSave() {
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
