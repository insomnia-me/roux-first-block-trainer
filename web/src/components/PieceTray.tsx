import {
  PIECES,
  PIECE_COLORS,
  PIECE_LABELS,
  type Piece,
  type Placements,
} from "../domain/placements";

interface PieceTrayProps {
  placements: Placements;
  selected: Piece;
  onSelect: (piece: Piece) => void;
  onRotate: (piece: Piece) => void;
  onRemove: (piece: Piece) => void;
}

const COLOR_HEX: Record<string, string> = {
  white: "#f5f4ef",
  green: "#20b66a",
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
        <div>
          <span className="eyebrow">Пять деталей</span>
          <h2>Выбери деталь</h2>
        </div>
        <span className="progress-count">
          {Object.values(placements).filter(Boolean).length}/5
        </span>
      </div>

      <div className="piece-list">
        {PIECES.map((piece) => {
          const placement = placements[piece];
          return (
            <button
              key={piece}
              type="button"
              className={`piece-row ${selected === piece ? "is-active" : ""}`}
              aria-label={PIECE_LABELS[piece]}
              aria-pressed={selected === piece}
              onClick={() => onSelect(piece)}
            >
              <span className="piece-swatches" aria-hidden="true">
                {PIECE_COLORS[piece].map((color) => (
                  <i key={color} style={{ background: COLOR_HEX[color] }} />
                ))}
              </span>
              <span className="piece-copy">
                <strong>{PIECE_LABELS[piece]}</strong>
                <small>{placement ? `${placement.slot} · ↻${placement.orientation}` : "Не задана"}</small>
              </span>
              <span className={`piece-status ${placement ? "is-done" : ""}`}>
                {placement ? "✓" : "·"}
              </span>
            </button>
          );
        })}
      </div>

      {activePlacement && (
        <div className="piece-actions">
          <button
            type="button"
            className="quiet-button"
            aria-label="Повернуть деталь"
            onClick={() => onRotate(selected)}
          >
            Повернуть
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
      )}
    </section>
  );
}

