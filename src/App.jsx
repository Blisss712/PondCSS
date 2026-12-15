import { useEffect, useState } from "react";
import HowToPlayModal from "./components/HowToPlayModal";
import { levelIndexOfId } from "./data/levels";
import { STORAGE_KEY, loadSave } from "./lib/save";
import GamePage from "./pages/GamePage";
import LevelMenuPage from "./pages/LevelMenuPage";

const DEFAULT_TITLE = "Pondflex — a tiny flexbox game";

export default function App() {
  const [initial] = useState(() => {
    const saved = loadSave();
    return { ...saved, solved: new Set(saved.solved) };
  });

  const [screen, setScreen] = useState("menu");
  const [levelIndex, setLevelIndex] = useState(initial.levelIndex);
  const [solved, setSolved] = useState(initial.solved);
  const [drafts, setDrafts] = useState(initial.drafts);
  const [showHelp, setShowHelp] = useState(false);
  const [resetKey, setResetKey] = useState(0);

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
    setResetKey((current) => current + 1);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="min-h-dvh overflow-x-hidden text-ink">
      {screen === "menu" ? (
        <LevelMenuPage
          levelIndex={levelIndex}
          solved={solved}
          onSelectLevel={openLevel}
          onHelp={() => setShowHelp(true)}
          onReset={() => resetGame(true)}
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
          onReset={resetGame}
          helpOpen={showHelp}
        />
      )}

      <HowToPlayModal open={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
}
