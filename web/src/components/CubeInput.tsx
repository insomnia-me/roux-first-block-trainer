import {
  isEdgePiece,
  type CornerSlot,
  type EdgeSlot,
  type Piece,
  type Placements,
} from "../domain/placements";
import { CubeScene } from "./CubeScene";

interface CubeInputProps {
  placements: Placements;
  selected: Piece;
  onPlace: (slot: EdgeSlot | CornerSlot) => void;
}

export function CubeInput({ placements, selected, onPlace }: CubeInputProps) {
  const selectedKind = isEdgePiece(selected) ? "edge" : "corner";

  return (
    <div className="cube-stage">
      <CubeScene
        placements={placements}
        selectableKind={selectedKind}
        onSelectSlot={onPlace}
        label="Куб для ввода положения деталей"
      />
      <div className="cube-hint">
        <span>Тяни — быстро вращать</span>
        <span>Нажми на {selectedKind === "edge" ? "ребро" : "угол"}</span>
      </div>
    </div>
  );
}
