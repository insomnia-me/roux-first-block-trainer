import { OrbitControls } from "@react-three/drei";
import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useState } from "react";
import {
  faceColorsForPlacement,
  positionKind,
  slotFromPosition,
  type ColorName,
  type Face,
  type Position,
} from "../domain/cubeGeometry";
import {
  isEdgePiece,
  type CornerSlot,
  type EdgeSlot,
  type Piece,
  type Placements,
} from "../domain/placements";
import { CUBE_RENDER_CONFIG, ORBIT_CONFIG } from "./cubeControls";

interface CubeInputProps {
  placements: Placements;
  selected: Piece;
  onPlace: (slot: EdgeSlot | CornerSlot) => void;
}

const COLORS: Record<ColorName | "empty", string> = {
  white: "#ffffff",
  yellow: "#f4d545",
  green: "#27ae60",
  blue: "#3478d4",
  red: "#e24a4f",
  orange: "#ef8733",
  empty: "#d9d9d7",
};

const CENTER_COLORS: Record<Face, ColorName> = {
  U: "yellow",
  D: "white",
  L: "green",
  R: "blue",
  F: "orange",
  B: "red",
};

const FACE_TRANSFORMS: Record<
  Face,
  { position: [number, number, number]; rotation: [number, number, number] }
> = {
  F: { position: [0, 0, 0.493], rotation: [0, 0, 0] },
  B: { position: [0, 0, -0.493], rotation: [0, Math.PI, 0] },
  R: { position: [0.493, 0, 0], rotation: [0, Math.PI / 2, 0] },
  L: { position: [-0.493, 0, 0], rotation: [0, -Math.PI / 2, 0] },
  U: { position: [0, 0.493, 0], rotation: [-Math.PI / 2, 0, 0] },
  D: { position: [0, -0.493, 0], rotation: [Math.PI / 2, 0, 0] },
};

function allPositions(): Position[] {
  const result: Position[] = [];
  for (let x = -1; x <= 1; x += 1) {
    for (let y = -1; y <= 1; y += 1) {
      for (let z = -1; z <= 1; z += 1) {
        if (x !== 0 || y !== 0 || z !== 0) result.push([x, y, z]);
      }
    }
  }
  return result;
}

const POSITIONS = allPositions();

function visibleFaces([x, y, z]: Position): Face[] {
  const faces: Face[] = [];
  if (x === -1) faces.push("L");
  if (x === 1) faces.push("R");
  if (y === -1) faces.push("D");
  if (y === 1) faces.push("U");
  if (z === -1) faces.push("B");
  if (z === 1) faces.push("F");
  return faces;
}

function Cubelet({
  position,
  faceColors,
  selectable,
  occupied,
  onSelect,
}: {
  position: Position;
  faceColors: Partial<Record<Face, ColorName>>;
  selectable: boolean;
  occupied: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const click = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (selectable) onSelect();
  };
  return (
    <group
      position={position.map((value) => value * 1.03) as [number, number, number]}
      onClick={click}
      onPointerEnter={(event) => {
        event.stopPropagation();
        if (selectable) setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <mesh onClick={click}>
        <boxGeometry args={[0.96, 0.96, 0.96]} />
        <meshStandardMaterial
          color={hovered ? "#5a5a58" : occupied ? "#30302f" : "#242423"}
          roughness={0.9}
        />
      </mesh>
      {visibleFaces(position).map((face) => {
        const transform = FACE_TRANSFORMS[face];
        return (
          <mesh
            key={face}
            position={transform.position}
            rotation={transform.rotation}
            onClick={click}
          >
            <planeGeometry args={[0.78, 0.78]} />
            <meshStandardMaterial
              color={COLORS[faceColors[face] ?? "empty"]}
              roughness={0.6}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export function CubeInput({ placements, selected, onPlace }: CubeInputProps) {
  const placementBySlot = useMemo(
    () =>
      new Map(
        Object.values(placements)
          .filter((placement) => placement !== null)
          .map((placement) => [placement.slot, placement]),
      ),
    [placements],
  );
  const selectedKind = isEdgePiece(selected) ? "edge" : "corner";

  return (
    <div className="cube-stage">
      <Canvas
        camera={{ position: [5.8, 4.8, 6.6], fov: 35 }}
        dpr={CUBE_RENDER_CONFIG.dpr}
        frameloop={CUBE_RENDER_CONFIG.frameloop}
        gl={{
          antialias: CUBE_RENDER_CONFIG.antialias,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <ambientLight intensity={2.1} />
        <directionalLight position={[5, 7, 6]} intensity={1.8} />
        <group rotation={[0.08, -0.12, 0]}>
          {POSITIONS.map((position) => {
            const slot = slotFromPosition(position);
            const placement = slot ? placementBySlot.get(slot) : null;
            const isCenter = visibleFaces(position).length === 1;
            const centerFace = isCenter ? visibleFaces(position)[0] : null;
            const faceColors = placement
              ? faceColorsForPlacement(placement)
              : centerFace
                ? { [centerFace]: CENTER_COLORS[centerFace] }
                : {};
            const selectable = positionKind(position) === selectedKind;
            return (
              <Cubelet
                key={position.join(",")}
                position={position}
                faceColors={faceColors}
                selectable={selectable}
                occupied={Boolean(placement)}
                onSelect={() => slot && onPlace(slot)}
              />
            );
          })}
        </group>
        <OrbitControls
          enablePan={ORBIT_CONFIG.enablePan}
          enableZoom={ORBIT_CONFIG.enableZoom}
          enableDamping={ORBIT_CONFIG.enableDamping}
          rotateSpeed={ORBIT_CONFIG.rotateSpeed}
        />
      </Canvas>
      <div className="cube-hint">
        <span>Тяни — быстро вращать</span>
        <span>Нажми на {selectedKind === "edge" ? "ребро" : "угол"}</span>
      </div>
    </div>
  );
}
