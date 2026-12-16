import { useEffect, useState } from "react";
import HowToPlayModal from "./components/HowToPlayModal";
import SettingsModal from "./components/SettingsModal";
import { levelIndexOfId } from "./data/levels";
import { STORAGE_KEY, loadSave } from "./lib/save";
import { loadSettings, saveSettings } from "./lib/settings";
import GamePage from "./pages/GamePage";
import LevelMenuPage from "./pages/LevelMenuPage";

const DEFAULT_TITLE = "Pondflex — a tiny flexbox game";
const THEME_COLORS = { day: "#f4efe2", night: "#061a16" };

export default function App() {
  const [initial] = useState(() => {
    const saved = loadSave();
    return { ...saved, solved: new Set(saved.solved) };
  });

  const [screen, setScreen] = useState("menu");
  const [levelIndex, setLevelIndex] = useState(initial.levelIndex);
  const [solved, setSolved] = useState(initial.solved);
  const [drafts, setDrafts] = useState(initial.drafts);
  const [settings, setSettings] = useState(loadSettings);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.nightMode
      ? "night"
      : "day";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        settings.nightMode ? THEME_COLORS.night : THEME_COLORS.day,
      );
    saveSettings(settings);
  }, [settings]);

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

  useEffect(() => {
    if (screen === "menu") {
      document.title = DEFAULT_TITLE;
    }
    window.scrollTo({ top: 0 });
  }, [screen]);

  function openLevel(levelId) {
    setLevelIndex(levelIndexOfId(levelId));
    setScreen("game");
  }

  function exitToMenu() {
    setScreen("menu");
  }

  function solveLevel(levelId) {
    setSolved((current) => {
      if (current.has(levelId)) return current;
      const next = new Set(current);
      next.add(levelId);
      return next;
    });
  }

  function changeDraft(levelId, code) {
    setDrafts((current) => ({ ...current, [levelId]: code }));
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

    setSolved(new Set());
    setDrafts({});
    setLevelIndex(0);
    setShowHelp(false);
    setShowSettings(false);
    setResetKey((current) => current + 1);
    window.scrollTo({ top: 0 });
  }

  function toggleNightMode() {
    setSettings((current) => ({
      ...current,
      nightMode: !current.nightMode,
    }));
  }

  return (
    <div className="min-h-dvh overflow-x-hidden text-ink">
      {screen === "menu" ? (
        <LevelMenuPage
          levelIndex={levelIndex}
          solved={solved}
          onSelectLevel={openLevel}
          onHelp={() => setShowHelp(true)}
          onSettings={() => setShowSettings(true)}
          nightMode={settings.nightMode}
        />
      ) : (
        <GamePage
          key={resetKey}
          levelIndex={levelIndex}
          onLevelChange={setLevelIndex}
          solved={solved}
          onSolve={solveLevel}
          drafts={drafts}
          onDraftChange={changeDraft}
          onExitToMenu={exitToMenu}
          onHelp={() => setShowHelp(true)}
          onSettings={() => setShowSettings(true)}
          onReset={resetGame}
          helpOpen={showHelp}
          settingsOpen={showSettings}
          nightMode={settings.nightMode}
        />
      )}

      <HowToPlayModal open={showHelp} onClose={() => setShowHelp(false)} />
      <SettingsModal
        open={showSettings}
        onClose={() => setShowSettings(false)}
        nightMode={settings.nightMode}
        onToggleNightMode={toggleNightMode}
        onReset={() => resetGame(true)}
      />
    </div>
  );
}
