import type { CornerSlot, EdgeSlot, Placement } from "./placements";

export type Face = "U" | "D" | "L" | "R" | "F" | "B";
export type Position = readonly [number, number, number];
export type ColorName = "white" | "yellow" | "green" | "blue" | "red" | "orange";

export const FACE_LABELS: Record<Face, string> = {
  U: "вверх",
  D: "низ",
  L: "слева",
  R: "справа",
  F: "спереди",
  B: "сзади",
};

export const COLOR_LABELS: Record<ColorName, string> = {
  white: "белый",
  yellow: "жёлтый",
  green: "зелёный",
  blue: "синий",
  red: "красный",
  orange: "оранжевый",
};

const EDGE_BY_POSITION: Record<string, EdgeSlot> = {
  "0,1,1": "UF",
  "1,1,0": "UR",
  "0,1,-1": "UB",
  "-1,1,0": "UL",
  "0,-1,1": "DF",
  "1,-1,0": "DR",
  "0,-1,-1": "DB",
  "-1,-1,0": "DL",
  "1,0,1": "FR",
  "-1,0,1": "FL",
  "1,0,-1": "BR",
  "-1,0,-1": "BL",
};

const CORNER_BY_POSITION: Record<string, CornerSlot> = {
  "1,1,1": "UFR",
  "1,1,-1": "UBR",
  "-1,1,-1": "UBL",
  "-1,1,1": "UFL",
  "1,-1,1": "DFR",
  "1,-1,-1": "DBR",
  "-1,-1,-1": "DBL",
  "-1,-1,1": "DFL",
};

export const SLOT_FACES: Record<EdgeSlot | CornerSlot, readonly Face[]> = {
  UF: ["U", "F"],
  UR: ["U", "R"],
  UB: ["U", "B"],
  UL: ["U", "L"],
  DF: ["D", "F"],
  DR: ["D", "R"],
  DB: ["D", "B"],
  DL: ["D", "L"],
  FR: ["F", "R"],
  FL: ["F", "L"],
  BR: ["B", "R"],
  BL: ["B", "L"],
  UFR: ["U", "F", "R"],
  UBR: ["U", "R", "B"],
  UBL: ["U", "B", "L"],
  UFL: ["U", "L", "F"],
  DFR: ["D", "R", "F"],
  DBR: ["D", "B", "R"],
  DBL: ["D", "L", "B"],
  DFL: ["D", "F", "L"],
};

const STICKER_COLORS: Record<Placement["piece"], readonly ColorName[]> = {
  WhiteGreen: ["white", "green"],
  GreenRed: ["red", "green"],
  GreenOrange: ["orange", "green"],
  WhiteGreenRed: ["white", "green", "red"],
  WhiteGreenOrange: ["white", "orange", "green"],
};

export function slotFromPosition(position: Position): EdgeSlot | CornerSlot | null {
  const key = position.join(",");
  return EDGE_BY_POSITION[key] ?? CORNER_BY_POSITION[key] ?? null;
}

export function faceColorsForPlacement(
  placement: Placement,
): Partial<Record<Face, ColorName>> {
  const faces = SLOT_FACES[placement.slot];
  const colors = STICKER_COLORS[placement.piece];
  const destinationFaces =
    placement.kind === "edge"
      ? placement.orientation === 0
        ? faces
        : [faces[1], faces[0]]
      : placement.orientation === 0
        ? faces
        : placement.orientation === 1
          ? [faces[2], faces[0], faces[1]]
          : [faces[1], faces[2], faces[0]];
  return Object.fromEntries(
    colors.map((color, index) => [destinationFaces[index], color]),
  );
}

export function stickerFaceAssignments(placement: Placement) {
  const faceColors = faceColorsForPlacement(placement);
  return Object.entries(faceColors).map(([face, color]) => ({
    color,
    face: face as Face,
    faceLabel: FACE_LABELS[face as Face],
  }));
}

export function positionKind(position: Position): "edge" | "corner" | "other" {
  const slot = slotFromPosition(position);
  if (!slot) return "other";
  return slot.length === 2 ? "edge" : "corner";
}
