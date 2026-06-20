import { useEffect, useState } from "react";
import type { Method, SolveResult } from "../solver/types";
import { SolutionCard } from "./SolutionCard";

const METHODS: Array<{
  id: Method;
  title: string;
  description: string;
  key: keyof SolveResult;
}> = [
  {
    id: "squarePair",
    title: "Square + Pair",
    description: "Сначала квадрат, затем последняя пара",
    key: "squarePair",
  },
  {
    id: "lineLine",
    title: "Line + Line",
    description: "Сначала E-линия, затем D-линия",
    key: "lineLine",
  },
];

interface SolutionsPanelProps {
  result: SolveResult;
}

export function SolutionsPanel({ result }: SolutionsPanelProps) {
  const [method, setMethod] = useState<Method>("squarePair");
  const [variant, setVariant] = useState(0);
  const activeMethod = METHODS.find((item) => item.id === method) ?? METHODS[0];
  const solutions = result[activeMethod.key];
  const activeSolution = solutions[variant] ?? solutions[0];

  useEffect(() => {
    setVariant(0);
  }, [method, result]);

  if (!activeSolution) return null;

  return (
    <div className="solutions-panel">
      <div className="method-tabs" role="tablist" aria-label="Метод решения">
        {METHODS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-label={item.title}
            aria-selected={method === item.id}
            className={method === item.id ? "is-active" : ""}
            onClick={() => setMethod(item.id)}
          >
            <strong>{item.title}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </div>

      {solutions.length > 1 && (
        <div className="solution-variants">
          <span>Вариант</span>
          {solutions.map((solution, index) => (
            <button
              type="button"
              key={`${solution.moves.join("-")}-${index}`}
              aria-label={`Вариант ${index + 1}`}
              className={variant === index ? "is-active" : ""}
              onClick={() => setVariant(index)}
            >
              {index + 1}
              <small>{solution.moveCount} STM</small>
            </button>
          ))}
        </div>
      )}

      <SolutionCard title={activeMethod.title} solution={activeSolution} />
    </div>
  );
}
