import { useEffect, useMemo, useState } from "react";
import { CubeInput } from "./components/CubeInput";
import { PieceTray } from "./components/PieceTray";
import { SolutionsPanel } from "./components/SolutionsPanel";
import {
  EMPTY_PLACEMENTS,
  L_TURN_PLACEMENTS,
  PIECES,
  SOLVED_PLACEMENTS,
  isComplete,
  placePiece,
  removePiece,
  rotatePiece,
  toPlacementArray,
  type CornerSlot,
  type EdgeSlot,
  type Piece,
  type Placements,
} from "./domain/placements";
import { solvePosition } from "./solver/client";
import type { SolveResult } from "./solver/types";

export default function App() {
  const demo = new URLSearchParams(window.location.search).get("demo");
  const [placements, setPlacements] = useState<Placements>(
    demo === "solved"
      ? SOLVED_PLACEMENTS
      : demo === "turn"
        ? L_TURN_PLACEMENTS
        : EMPTY_PLACEMENTS,
  );
  const [selected, setSelected] = useState<Piece>("WhiteGreen");
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<SolveResult | null>(null);
  const [solving, setSolving] = useState(false);
  const complete = useMemo(() => isComplete(placements), [placements]);

  useEffect(() => {
    const selectPieceWithHotkey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.matches("input, textarea, select, [contenteditable='true']")
      ) {
        return;
      }

      const index = Number(event.key) - 1;
      if (index < 0 || index >= PIECES.length) return;

      event.preventDefault();
      setSelected(PIECES[index]);
      setMessage(null);
    };

    window.addEventListener("keydown", selectPieceWithHotkey);
    return () => window.removeEventListener("keydown", selectPieceWithHotkey);
  }, []);

  const handlePlace = (slot: EdgeSlot | CornerSlot) => {
    const next = placePiece(placements, selected, slot);
    if (next.error) {
      setMessage(next.error);
      return;
    }
    setPlacements(next.placements);
    setMessage(null);
    setResult(null);
  };

  const handleSolve = async () => {
    if (!complete) return;
    setSolving(true);
    setMessage(null);
    try {
      const solved = await solvePosition(toPlacementArray(placements));
      setResult(solved);
      window.setTimeout(
        () => document.querySelector("#solutions")?.scrollIntoView({ behavior: "smooth" }),
        50,
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Не удалось найти решение");
    } finally {
      setSolving(false);
    }
  };

  return (
    <main className="app">
      <section className="trainer">
        <div className="trainer-shell">
          <CubeInput
            placements={placements}
            selected={selected}
            onPlace={handlePlace}
          />
          <aside className="control-panel">
            <p className="orientation-note">
              Белый снизу · зелёный слева · оранжевый спереди
            </p>
            <PieceTray
              placements={placements}
              selected={selected}
              onSelect={setSelected}
              onRotate={(piece) => {
                setPlacements((current) => rotatePiece(current, piece));
                setResult(null);
              }}
              onRemove={(piece) => {
                setPlacements((current) => removePiece(current, piece));
                setSelected(piece);
                setResult(null);
              }}
            />
            {message && <p className="inline-error">{message}</p>}
            <button
              className="solve-button"
              type="button"
              disabled={!complete || solving}
              onClick={handleSolve}
            >
              {solving ? <><i className="spinner" /> Ищу минимум…</> : "Найти решения"}
            </button>
            <button
              className="reset-button"
              type="button"
              onClick={() => {
                setPlacements(EMPTY_PLACEMENTS);
                setSelected("WhiteGreen");
                setResult(null);
                setMessage(null);
              }}
            >
              Сбросить
            </button>
          </aside>
        </div>
      </section>

      {result && (
        <section className="solutions" id="solutions">
          <div className="solutions-title">
            <h1>Решения</h1>
            <span>выбери метод и иди по ходам слева направо</span>
          </div>
          <SolutionsPanel result={result} />
        </section>
      )}
    </main>
  );
}
