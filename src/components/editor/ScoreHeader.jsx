const fields = [
  {
    id: "title",
    label: "歌名",
    placeholder: "未命名歌曲",
    spanClassName: "sm:col-span-2"
  },
  {
    id: "artist",
    label: "作者 / 演出者",
    placeholder: "輸入作者或演出者",
    spanClassName: "sm:col-span-2"
  },
  {
    id: "keyInfo",
    label: "Key",
    placeholder: "Key: C",
    spanClassName: ""
  },
  {
    id: "timeSignature",
    label: "拍號",
    placeholder: "4/4",
    spanClassName: ""
  },
  {
    id: "tempo",
    label: "Tempo",
    placeholder: "120",
    spanClassName: "sm:col-span-2 lg:col-span-1"
  }
];

function ScoreHeader({ score, onFieldChange }) {
  return (
    <section className="rounded-lg border border-gold/20 bg-panelBlack p-4 shadow-2xl shadow-black/20 sm:p-6">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold uppercase text-gold">
          Score Details
        </p>
        <h2 className="text-2xl font-bold text-softWhite">樂譜基本資訊</h2>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {fields.map((field) => (
          <label
            className={`flex flex-col gap-2 ${field.spanClassName}`}
            htmlFor={field.id}
            key={field.id}
          >
            <span className="text-sm font-medium text-mutedGray">
              {field.label}
            </span>
            <input
              className="min-h-11 rounded-md border border-gold/20 bg-deepBlack px-3 py-2 text-base text-softWhite outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20"
              id={field.id}
              onChange={(event) => onFieldChange(field.id, event.target.value)}
              placeholder={field.placeholder}
              type="text"
              value={score[field.id]}
            />
          </label>
        ))}
      </div>
    </section>
  );
}

export default ScoreHeader;
