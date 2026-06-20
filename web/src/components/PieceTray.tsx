import {
  PIECES,
  PIECE_COLORS,
  PIECE_LABELS,
  type Piece,
  type Placements,
} from "../domain/placements";
import {
  COLOR_LABELS,
  stickerFaceAssignments,
} from "../domain/cubeGeometry";

interface PieceTrayProps {
  placements: Placements;
  selected: Piece;
  onSelect: (piece: Piece) => void;
  onRotate: (piece: Piece) => void;
  onRemove: (piece: Piece) => void;
}

const COLOR_HEX: Record<string, string> = {
  white: "#f5f4ef",
  yellow: "#f4d545",
  green: "#20b66a",
  blue: "#3478d4",
  red: "#e94f55",
  orange: "#f58a35",
};

export function PieceTray({
  placements,
  selected,
  onSelect,
  onRotate,
  onRemove,
}: PieceTrayProps) {
  const activePlacement = placements[selected];
  return (
    <section className="piece-tray" aria-label="Детали первого блока">
      <div className="section-heading">
        <h2>Детали</h2>
        <span className="progress-count">
          {Object.values(placements).filter(Boolean).length}/5
        </span>
      </div>
      <p className="hotkey-help">1–3 — рёбра · 4–5 — углы</p>

      <div className="piece-list">
        {PIECES.map((piece, index) => {
          const placement = placements[piece];
          const pieceNumber = index + 1;
          const pieceType = index < 3 ? "Ребро" : "Угол";
          return (
            <button
              key={piece}
              type="button"
              className={`piece-row ${selected === piece ? "is-active" : ""}`}
              aria-label={`${pieceNumber} · ${pieceType} · ${PIECE_LABELS[piece]}`}
              aria-pressed={selected === piece}
              onClick={() => onSelect(piece)}
            >
              <kbd className="piece-hotkey" aria-hidden="true">
                {pieceNumber}
              </kbd>
              <span className="piece-swatches" aria-hidden="true">
                {PIECE_COLORS[piece].map((color) => (
                  <i key={color} style={{ background: COLOR_HEX[color] }} />
                ))}
              </span>
              <span className="piece-copy">
                <span className="piece-type">{pieceType}</span>
                <strong>{PIECE_LABELS[piece]}</strong>
                <small>{placement ? `Позиция ${placement.slot}` : "Не задана"}</small>
              </span>
              <span className={`piece-status ${placement ? "is-done" : ""}`}>
                {placement ? "✓" : "·"}
              </span>
            </button>
          );
        })}
      </div>

      {activePlacement && (
        <div className="piece-inspector">
          <div className="inspector-head">
            <strong>Куда смотрят цвета</strong>
            <span>{activePlacement.slot}</span>
          </div>
          <div className="sticker-directions">
            {stickerFaceAssignments(activePlacement).map(
              ({ color, face, faceLabel }) => (
                <div key={color} className="sticker-direction">
                  <i style={{ background: COLOR_HEX[color] }} />
                  <span>
                    {COLOR_LABELS[color]} → {faceLabel} ({face})
                  </span>
                </div>
              ),
            )}
          </div>
          <p className="inspector-help">
            Сверь цвета, затем выбери следующую деталь клавишей 1–5.
          </p>
          <div className="piece-actions">
            <button
              type="button"
              className="quiet-button"
              aria-label="Повернуть деталь"
              onClick={() => onRotate(selected)}
            >
              Сменить ориентацию
            </button>
            <button
              type="button"
              className="quiet-button danger"
              aria-label="Убрать деталь"
              onClick={() => onRemove(selected)}
            >
              Убрать
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
