import { useEffect, useRef, useState } from "react";
import type { TwistyPlayer as TwistyPlayerElement } from "cubing/twisty";
import { inverseAlgorithm } from "../domain/notation";
import type { Solution } from "../solver/types";

const INTERMEDIATE_LABEL = {
  frontSquare: "Front square",
  backSquare: "Back square",
  eLine: "E-line",
} as const;

interface SolutionCardProps {
  title: string;
  solution: Solution;
}

export function SolutionCard({ title, solution }: SolutionCardProps) {
  const [step, setStep] = useState(solution.moves.length);
  const playerHost = useRef<HTMLDivElement>(null);
  const playerRef = useRef<TwistyPlayerElement | null>(null);
  const firstPhase = solution.method === "squarePair" ? "Square" : "E-line";
  const secondPhase = solution.method === "squarePair" ? "Pair" : "D-line";

  useEffect(() => {
    setStep(solution.moves.length);
  }, [solution]);

  useEffect(() => {
    if (!playerHost.current || navigator.userAgent.includes("jsdom")) return;
    let cancelled = false;
    const host = playerHost.current;
    void import("cubing/twisty").then(({ TwistyPlayer }) => {
      if (cancelled) return;
      host.replaceChildren();
      const player = new TwistyPlayer({
        puzzle: "3x3x3",
        alg: solution.moves.slice(0, step).join(" "),
        experimentalSetupAlg: inverseAlgorithm(solution.moves),
        background: "none",
        controlPanel: "none",
        viewerLink: "none",
        hintFacelets: "none",
      });
      host.append(player);
      player.jumpToEnd({ flash: false });
      playerRef.current = player;
    });
    return () => {
      cancelled = true;
      playerRef.current = null;
      host.replaceChildren();
    };
  }, [solution, step]);

  return (
    <article className="solution-card">
      <header className="solution-head">
        <div>
          <span className="eyebrow">{INTERMEDIATE_LABEL[solution.intermediate]}</span>
          <h3>{title}</h3>
        </div>
        <span className="stm">{solution.moveCount} STM</span>
      </header>

      <div className="solution-player" ref={playerHost} aria-label="3D-анимация решения" />

      <div className="step-meta">
        <span>{firstPhase}</span>
        <span>Шаг {step} / {solution.moves.length}</span>
        <span>{secondPhase}</span>
      </div>

      <div className="algorithm" aria-label="Алгоритм">
        {solution.moves.map((move, index) => (
          <button
            type="button"
            key={`${move}-${index}`}
            aria-label={`Ход ${index + 1}: ${move}`}
            className={`${index < step ? "is-played" : ""} ${
              index === solution.phaseBoundary ? "phase-start" : ""
            }`}
            onClick={() => setStep(index + 1)}
          >
            {move}
          </button>
        ))}
        {solution.moves.length === 0 && <span className="already-solved">Уже собрано</span>}
      </div>

      <div className="step-controls">
        <button
          type="button"
          aria-label="В начало"
          onClick={() => setStep(0)}
          disabled={step === 0}
        >
          |‹
        </button>
        <button
          type="button"
          aria-label="Предыдущий ход"
          onClick={() => setStep((value) => Math.max(0, value - 1))}
          disabled={step === 0}
        >
          ‹
        </button>
        <button
          type="button"
          className="play-solution"
          aria-label="Проиграть решение"
          disabled={solution.moves.length === 0}
          onClick={() => {
            setStep(solution.moves.length);
            window.setTimeout(() => {
              playerRef.current?.jumpToStart({ flash: false });
              playerRef.current?.play();
            }, 50);
          }}
        >
          ▶
        </button>
        <button
          type="button"
          aria-label="Следующий ход"
          onClick={() => setStep((value) => Math.min(solution.moves.length, value + 1))}
          disabled={step === solution.moves.length}
        >
          ›
        </button>
        <button
          type="button"
          aria-label="В конец"
          onClick={() => setStep(solution.moves.length)}
          disabled={step === solution.moves.length}
        >
          ›|
        </button>
      </div>
    </article>
  );
}
