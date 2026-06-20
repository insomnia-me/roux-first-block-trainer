import { useMemo, useState } from "react";
import { CubeInput } from "./components/CubeInput";
import { PieceTray } from "./components/PieceTray";
import { SolutionCard } from "./components/SolutionCard";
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
import type { Solution, SolveResult } from "./solver/types";

function MethodResults({
  title,
  solutions,
}: {
  title: string;
  solutions: Solution[];
}) {
  const [selected, setSelected] = useState(0);
  const active = solutions[selected] ?? solutions[0];
  if (!active) return null;
  return (
    <div className="method-result">
      {solutions.length > 1 && (
        <div className="variant-tabs" aria-label={`Варианты ${title}`}>
          {solutions.map((solution, index) => (
            <button
              type="button"
              key={`${solution.moves.join("-")}-${index}`}
              className={selected === index ? "is-active" : ""}
              onClick={() => setSelected(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
      )}
      <SolutionCard title={title} solution={active} />
    </div>
  );
}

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

  const handlePlace = (slot: EdgeSlot | CornerSlot) => {
    const next = placePiece(placements, selected, slot);
    if (next.error) {
      setMessage(next.error);
      return;
    }
    setPlacements(next.placements);
    setMessage(null);
    setResult(null);
    const nextPiece = PIECES.find((piece) => next.placements[piece] === null);
    if (nextPiece) setSelected(nextPiece);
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
    <main>
      <header className="site-header">
        <a className="brand" href="./" aria-label="Roux First Block">
          <span className="brand-mark">FB</span>
          <span>roux trainer</span>
        </a>
        <div className="orientation">
          <span>Белый ↓</span>
          <span>Зелёный ←</span>
          <span>Красный к себе</span>
        </div>
      </header>

      <section className="hero">
        <div className="intro">
          <span className="eyebrow">First block · green</span>
          <h1>Покажи, где лежат пять деталей.</h1>
          <p>
            Выбери деталь справа, нажми на её место на кубе и поверни,
            если цвета смотрят не туда.
          </p>
        </div>

        <div className="trainer-shell">
          <CubeInput
            placements={placements}
            selected={selected}
            onPlace={handlePlace}
          />
          <aside className="control-panel">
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
            <div>
              <span className="eyebrow">Минимум по STM</span>
              <h2>Два способа построить блок</h2>
            </div>
            <p>
              Граница фаз настоящая: собранная структура больше не ломается.
            </p>
          </div>
          <div className="solutions-grid">
            <MethodResults title="Square + Pair" solutions={result.squarePair} />
            <MethodResults title="Line + Line" solutions={result.lineLine} />
          </div>
        </section>
      )}

      <footer>
        <span>Roux First Block Trainer</span>
        <a href="https://book.rouxers.com/fb.html">Roux Reader ↗</a>
      </footer>
    </main>
  );
}
