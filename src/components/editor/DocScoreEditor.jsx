import ScoreRow from "./ScoreRow";

function DocScoreEditor({
  score,
  onAddRow,
  onCellChange,
  onDeleteRow,
  onHeightChange,
  onMoveRow,
  onSectionChange
}) {
  return (
    <section className="score-editor-shell rounded-lg border border-gold/20 bg-panelBlack p-4 shadow-2xl shadow-black/20 sm:p-6">
      <div className="score-editor-title flex flex-col gap-1">
        <p className="text-sm font-semibold uppercase text-gold">
          Chord Grid
        </p>
        <h2 className="text-2xl font-bold text-softWhite">4 欄和弦編輯</h2>
      </div>

      <div className="score-paper mt-6 overflow-x-auto rounded-md bg-white p-4 text-black sm:p-6 lg:p-8">
        <div className="score-paper-inner mx-auto min-w-[760px] max-w-[980px] font-serif">
          <div className="mb-7 flex items-start justify-between gap-6 font-sans">
            <h3 className="w-full max-w-[24rem] text-2xl font-bold text-black">
              {score.title || "未命名歌曲"}
            </h3>
            <div className="shrink-0 text-right text-2xl font-bold text-black">
              {score.keyInfo || "Key: C"}
            </div>
          </div>

          <div className="border-l-2 border-t-2 border-black">
            {score.rows.map((row, rowIndex) => (
              <ScoreRow
                key={row.id}
                isFirstRow={rowIndex === 0}
                isLastRow={rowIndex === score.rows.length - 1}
                onCellChange={onCellChange}
                onDeleteRow={onDeleteRow}
                onHeightChange={onHeightChange}
                onMoveRow={onMoveRow}
                onSectionChange={onSectionChange}
                row={row}
                rowNumber={rowIndex + 1}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="editor-actions mt-4 flex justify-end">
        <button
          className="min-h-11 rounded-md border border-gold bg-gold px-5 py-2 text-sm font-bold text-deepBlack transition hover:bg-softWhite focus:outline-none focus:ring-2 focus:ring-gold/40"
          onClick={onAddRow}
          type="button"
        >
          新增行
        </button>
      </div>
    </section>
  );
}

export default DocScoreEditor;
