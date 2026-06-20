export function inverseMove(move: string): string {
  if (move.endsWith("2")) return move;
  if (move.endsWith("'")) return move.slice(0, -1);
  return `${move}'`;
}

export function inverseAlgorithm(moves: readonly string[]): string {
  return [...moves].reverse().map(inverseMove).join(" ");
}
