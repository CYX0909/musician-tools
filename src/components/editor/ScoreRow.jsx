import { useRowResize } from "../../hooks/useRowResize";

function ScoreRow({
  isFirstRow,
  isLastRow,
  row,
  rowNumber,
  onCellChange,
  onDeleteRow,
  onHeightChange,
  onMoveRow,
  onSectionChange
}) {
  const rowHeightValue = Number(row.height) || 1.1;
  const rowHeight = `${rowHeightValue}cm`;
  const { resizeHandleProps } = useRowResize({
    height: rowHeightValue,
    onHeightChange,
    rowId: row.id
  });

  return (
    <div className="grid grid-cols-[1fr_auto] border-b-2 border-black">
      <div className="grid grid-cols-4">
        {row.cells.map((cell, cellIndex) => (
          <div
            className="relative border-r-2 border-black bg-white"
            key={`${row.id}-${cellIndex}`}
            style={{ minHeight: rowHeight }}
          >
            {cellIndex === 0 ? (
              <input
                aria-label={`第 ${rowNumber} 行段落名稱`}
                className="absolute left-2 top-1 z-10 w-[calc(100%-1rem)] bg-transparent text-2xl font-bold leading-none text-black outline-none placeholder:text-black/35 focus:ring-2 focus:ring-black/20"
                id={`section-${row.id}`}
                onChange={(event) =>
                  onSectionChange(row.id, event.target.value)
                }
                placeholder="Intro"
                type="text"
                value={row.section}
              />
            ) : null}

            <label
              className="block h-full"
              htmlFor={`cell-${row.id}-${cellIndex}`}
            >
              <span className="sr-only">
                第 {rowNumber} 行第 {cellIndex + 1} 格和弦
              </span>
              <textarea
                className={`h-full w-full resize-none bg-transparent px-2 pb-1 text-2xl font-bold leading-8 text-black outline-none placeholder:text-black/25 focus:ring-2 focus:ring-black/20 ${
                  cellIndex === 0 ? "pt-8" : "pt-7"
                }`}
                id={`cell-${row.id}-${cellIndex}`}
                onChange={(event) =>
                  onCellChange(row.id, cellIndex, event.target.value)
                }
                placeholder={cellIndex === 0 ? "A    E/G#" : "C#m   Bm   E"}
                style={{ minHeight: rowHeight }}
                value={cell}
              />
            </label>
          </div>
        ))}
      </div>

      <div className="row-controls grid w-12 grid-rows-4 border-r-2 border-black bg-white font-sans text-sm font-bold text-black">
        <button
          aria-label={`上移第 ${rowNumber} 行`}
          className="border-b-2 border-black transition hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-black/30 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
          disabled={isFirstRow}
          onClick={() => onMoveRow(row.id, -1)}
          type="button"
        >
          上
        </button>
        <button
          aria-label={`下移第 ${rowNumber} 行`}
          className="border-b-2 border-black transition hover:bg-yellow-100 focus:outline-none focus:ring-2 focus:ring-black/30 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400"
          disabled={isLastRow}
          onClick={() => onMoveRow(row.id, 1)}
          type="button"
        >
          下
        </button>
        <button
          aria-label={`刪除第 ${rowNumber} 行`}
          className="transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-black/30"
          onClick={() => onDeleteRow(row.id)}
          type="button"
        >
          刪
        </button>
        <div
          aria-label={`調整第 ${rowNumber} 行高度`}
          className="row-resize-handle flex cursor-ns-resize touch-none select-none items-center justify-center border-t-2 border-black text-base transition hover:bg-yellow-100"
          role="separator"
          tabIndex={0}
          {...resizeHandleProps}
        >
          ↕
        </div>
      </div>
    </div>
  );
}

export default ScoreRow;
