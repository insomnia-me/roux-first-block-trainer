export function inverseMove(move: string): string {
  if (move.endsWith("2")) return move;
  if (move.endsWith("'")) return move.slice(0, -1);
  return `${move}'`;
}

export function inverseAlgorithm(moves: readonly string[]): string {
  return [...moves].reverse().map(inverseMove).join(" ");
}

const MOVE_LAYER_LABELS: Record<string, string> = {
  U: "верхняя грань",
  D: "нижняя грань",
  L: "левая грань",
  R: "правая грань",
  F: "передняя грань",
  B: "задняя грань",
  u: "две верхние грани",
  d: "две нижние грани",
  l: "две левые грани",
  r: "две правые грани",
  f: "две передние грани",
  b: "две задние грани",
  M: "средний вертикальный слой",
  E: "средний горизонтальный слой",
  S: "средний фронтальный слой",
};

export function describeMove(move: string): string {
  const layer = MOVE_LAYER_LABELS[move[0]] ?? "слой куба";
  const direction = move.endsWith("2")
    ? "на 180°"
    : move.endsWith("'")
      ? "против часовой стрелки"
      : "по часовой стрелке";
  return `${move} — ${layer} ${direction}`;
}
