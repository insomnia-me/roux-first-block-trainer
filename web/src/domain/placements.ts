export const PIECES = [
  "WhiteGreen",
  "GreenRed",
  "GreenOrange",
  "WhiteGreenRed",
  "WhiteGreenOrange",
] as const;

export type Piece = (typeof PIECES)[number];
export type EdgePiece = Extract<Piece, "WhiteGreen" | "GreenRed" | "GreenOrange">;
export type CornerPiece = Exclude<Piece, EdgePiece>;

export const EDGE_SLOTS = [
  "UF",
  "UR",
  "UB",
  "UL",
  "DF",
  "DR",
  "DB",
  "DL",
  "FR",
  "FL",
  "BR",
  "BL",
] as const;

export const CORNER_SLOTS = [
  "UFR",
  "UBR",
  "UBL",
  "UFL",
  "DFR",
  "DBR",
  "DBL",
  "DFL",
] as const;

export type EdgeSlot = (typeof EDGE_SLOTS)[number];
export type CornerSlot = (typeof CORNER_SLOTS)[number];

export type Placement =
  | {
      kind: "edge";
      piece: EdgePiece;
      slot: EdgeSlot;
      orientation: number;
    }
  | {
      kind: "corner";
      piece: CornerPiece;
      slot: CornerSlot;
      orientation: number;
    };

export type Placements = Record<Piece, Placement | null>;

export const EMPTY_PLACEMENTS: Placements = {
  WhiteGreen: null,
  GreenRed: null,
  GreenOrange: null,
  WhiteGreenRed: null,
  WhiteGreenOrange: null,
};

export const SOLVED_PLACEMENTS: Placements = {
  WhiteGreen: {
    kind: "edge",
    piece: "WhiteGreen",
    slot: "DL",
    orientation: 0,
  },
  GreenRed: {
    kind: "edge",
    piece: "GreenRed",
    slot: "FL",
    orientation: 0,
  },
  GreenOrange: {
    kind: "edge",
    piece: "GreenOrange",
    slot: "BL",
    orientation: 0,
  },
  WhiteGreenRed: {
    kind: "corner",
    piece: "WhiteGreenRed",
    slot: "DFL",
    orientation: 0,
  },
  WhiteGreenOrange: {
    kind: "corner",
    piece: "WhiteGreenOrange",
    slot: "DBL",
    orientation: 0,
  },
};

export const L_TURN_PLACEMENTS: Placements = {
  WhiteGreen: {
    kind: "edge",
    piece: "WhiteGreen",
    slot: "BL",
    orientation: 0,
  },
  GreenRed: {
    kind: "edge",
    piece: "GreenRed",
    slot: "DL",
    orientation: 0,
  },
  GreenOrange: {
    kind: "edge",
    piece: "GreenOrange",
    slot: "UL",
    orientation: 0,
  },
  WhiteGreenRed: {
    kind: "corner",
    piece: "WhiteGreenRed",
    slot: "DBL",
    orientation: 1,
  },
  WhiteGreenOrange: {
    kind: "corner",
    piece: "WhiteGreenOrange",
    slot: "UBL",
    orientation: 2,
  },
};

export const PIECE_COLORS: Record<Piece, readonly string[]> = {
  WhiteGreen: ["white", "green"],
  GreenRed: ["green", "red"],
  GreenOrange: ["green", "orange"],
  WhiteGreenRed: ["white", "green", "red"],
  WhiteGreenOrange: ["white", "green", "orange"],
};

export const PIECE_LABELS: Record<Piece, string> = {
  WhiteGreen: "Бело-зелёное ребро",
  GreenRed: "Зелёно-красное ребро",
  GreenOrange: "Зелёно-оранжевое ребро",
  WhiteGreenRed: "Бело-зелёно-красный угол",
  WhiteGreenOrange: "Бело-зелёно-оранжевый угол",
};

export function isEdgePiece(piece: Piece): piece is EdgePiece {
  return piece === "WhiteGreen" || piece === "GreenRed" || piece === "GreenOrange";
}

export function placePiece(
  placements: Placements,
  piece: Piece,
  slot: EdgeSlot | CornerSlot,
): { placements: Placements; error: string | null } {
  const edge = isEdgePiece(piece);
  if (edge !== (slot.length === 2)) {
    return {
      placements,
      error: edge ? "Выбери позицию ребра" : "Выбери позицию угла",
    };
  }
  const occupied = Object.values(placements).some(
    (placement) => placement?.slot === slot && placement.piece !== piece,
  );
  if (occupied) {
    return { placements, error: "Эта позиция уже занята" };
  }
  const placement = edge
    ? ({
        kind: "edge",
        piece,
        slot: slot as EdgeSlot,
        orientation: 0,
      } satisfies Placement)
    : ({
        kind: "corner",
        piece: piece as CornerPiece,
        slot: slot as CornerSlot,
        orientation: 0,
      } satisfies Placement);
  return {
    placements: { ...placements, [piece]: placement },
    error: null,
  };
}

export function rotatePiece(placements: Placements, piece: Piece): Placements {
  const placement = placements[piece];
  if (!placement) return placements;
  const modulus = placement.kind === "edge" ? 2 : 3;
  return {
    ...placements,
    [piece]: {
      ...placement,
      orientation: (placement.orientation + 1) % modulus,
    },
  };
}

export function removePiece(placements: Placements, piece: Piece): Placements {
  return { ...placements, [piece]: null };
}

export function isComplete(placements: Placements): boolean {
  return PIECES.every((piece) => placements[piece] !== null);
}

export function toPlacementArray(placements: Placements): Placement[] {
  return PIECES.flatMap((piece) => {
    const placement = placements[piece];
    return placement ? [placement] : [];
  });
}
