function NotesSection({ notes, onNotesChange }) {
  return (
    <section className="rounded-lg border border-gold/20 bg-panelBlack p-4 shadow-2xl shadow-black/20 sm:p-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold uppercase text-gold">
          Notes
        </p>
        <h2 className="text-2xl font-bold text-softWhite">備註</h2>
      </div>

      <label className="mt-6 flex flex-col gap-2" htmlFor="score-notes">
        <span className="text-sm font-medium text-mutedGray">樂譜備註</span>
        <textarea
          className="min-h-32 w-full resize-y rounded-md border border-gold/20 bg-deepBlack px-3 py-2 text-base leading-7 text-softWhite outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
          id="score-notes"
          onChange={(event) => onNotesChange(event.target.value)}
          placeholder="輸入演奏提示、段落備註或排練提醒"
          value={notes}
        />
      </label>
    </section>
  );
}

export default NotesSection;
