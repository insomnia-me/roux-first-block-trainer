import { useEffect, useRef, useState } from "react";
import { describeMove } from "../domain/notation";
import {
  centerColorsFromState,
  placementsFromState,
} from "../solver/stateAdapter";
import type { Solution } from "../solver/types";
import { CubeScene } from "./CubeScene";

const INTERMEDIATE_LABEL = {
  frontSquare: "Передний квадрат",
  backSquare: "Задний квадрат",
  eLine: "E-линия",
} as const;

interface SolutionCardProps {
  title: string;
  solution: Solution;
}

export function SolutionCard({ title, solution }: SolutionCardProps) {
  const [step, setStep] = useState(0);
  const playTimer = useRef<number | null>(null);
  const firstPhase = solution.method === "squarePair" ? "Квадрат" : "E-линия";
  const secondPhase = solution.method === "squarePair" ? "Пара" : "D-линия";
  const currentState = solution.states[step] ?? solution.states[0];
  const nextMove = solution.moves[step];
  const firstPhaseMoves = solution.moves.slice(0, solution.phaseBoundary);
  const secondPhaseMoves = solution.moves.slice(solution.phaseBoundary);

  const stopPlayback = () => {
    if (playTimer.current !== null) {
      window.clearInterval(playTimer.current);
      playTimer.current = null;
    }
  };

  useEffect(() => {
    stopPlayback();
    setStep(0);
    return stopPlayback;
  }, [solution]);

  const goToStep = (nextStep: number) => {
    stopPlayback();
    setStep(Math.max(0, Math.min(solution.moves.length, nextStep)));
  };

  const play = () => {
    stopPlayback();
    if (solution.moves.length === 0) return;
    let nextStep = 0;
    setStep(0);
    playTimer.current = window.setInterval(() => {
      nextStep += 1;
      setStep(nextStep);
      if (nextStep >= solution.moves.length) stopPlayback();
    }, 650);
  };

  const renderMove = (move: string, index: number) => (
    <button
      type="button"
      key={`${move}-${index}`}
      aria-label={`Ход ${index + 1}: ${move}`}
      className={index < step ? "is-played" : index === step ? "is-next" : ""}
      onClick={() => goToStep(index + 1)}
    >
      <span>{index + 1}</span>
      {move}
    </button>
  );

  return (
    <article className="solution-card">
      <header className="solution-head">
        <div>
          <span className="eyebrow">
            {INTERMEDIATE_LABEL[solution.intermediate]}
          </span>
          <h3>{title}</h3>
        </div>
        <span className="stm">{solution.moveCount} STM</span>
      </header>

      {currentState && (
        <div className="solution-player">
          <CubeScene
            placements={placementsFromState(currentState)}
            centerColors={centerColorsFromState(currentState)}
            label={`Состояние куба после ${step} ходов`}
          />
          <span className="solution-cube-hint">
            Тяни куб — можно осмотреть все стороны
          </span>
        </div>
      )}

      <div className="solution-progress">
        <div>
          <strong>{step === 0 ? "Исходная позиция" : `После хода ${step}`}</strong>
          <span>
            {nextMove
              ? `Следующий ход: ${describeMove(nextMove)}`
              : "Первый блок собран"}
          </span>
        </div>
        <b>Шаг {step} / {solution.moves.length}</b>
      </div>

      {solution.moves.length > 0 ? (
        <div className="solution-phases">
          <div
            className="solution-phase"
            role="group"
            aria-label={`Фаза 1: ${firstPhase}`}
          >
            <div className="phase-heading">
              <span>1</span>
              <div>
                <strong>{firstPhase}</strong>
                <small>
                  {solution.intermediate === "backSquare"
                    ? "Собери заднюю структуру"
                    : solution.intermediate === "frontSquare"
                      ? "Собери переднюю структуру"
                      : "Собери реберную линию"}
                </small>
              </div>
            </div>
            <div className="phase-algorithm">
              {firstPhaseMoves.length > 0 ? (
                firstPhaseMoves.map((move, index) => renderMove(move, index))
              ) : (
                <span className="empty-phase">0 ходов — уже готово</span>
              )}
            </div>
          </div>

          <div
            className="solution-phase"
            role="group"
            aria-label={`Фаза 2: ${secondPhase}`}
          >
            <div className="phase-heading">
              <span>2</span>
              <div>
                <strong>{secondPhase}</strong>
                <small>Дострой первый блок</small>
              </div>
            </div>
            <div className="phase-algorithm">
              {secondPhaseMoves.length > 0 ? (
                secondPhaseMoves.map((move, index) =>
                  renderMove(move, index + solution.phaseBoundary),
                )
              ) : (
                <span className="empty-phase">0 ходов — уже готово</span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="already-solved">Первый блок уже собран</div>
      )}

      <div className="step-controls">
        <button
          type="button"
          aria-label="В начало"
          onClick={() => goToStep(0)}
          disabled={step === 0}
        >
          |‹
        </button>
        <button
          type="button"
          aria-label="Предыдущий ход"
          onClick={() => goToStep(step - 1)}
          disabled={step === 0}
        >
          ‹
        </button>
        <button
          type="button"
          className="play-solution"
          aria-label="Проиграть решение"
          disabled={solution.moves.length === 0}
          onClick={play}
        >
          ▶
        </button>
        <button
          type="button"
          aria-label="Следующий ход"
          onClick={() => goToStep(step + 1)}
          disabled={step === solution.moves.length}
        >
          ›
        </button>
        <button
          type="button"
          aria-label="В конец"
          onClick={() => goToStep(solution.moves.length)}
          disabled={step === solution.moves.length}
        >
          ›|
        </button>
      </div>
    </article>
  );
}
