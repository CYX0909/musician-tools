function ReadOnlyScore({ score }) {
  return (
    <div className="overflow-x-auto rounded-md bg-white p-4 text-black sm:p-6 lg:p-8">
      <div className="mx-auto min-w-[720px] max-w-[980px] font-serif">
        <div className="mb-7 flex items-start justify-between gap-6 font-sans">
          <h1 className="w-full max-w-[24rem] text-2xl font-bold text-black">
            {score.title || "未命名歌曲"}
          </h1>
          <div className="shrink-0 text-right text-2xl font-bold text-black">
            {score.keyInfo || "Key: C"}
          </div>
        </div>

        <div className="border-l-2 border-t-2 border-black">
          {score.rows.map((row) => {
            const rowHeight = `${Number(row.height) || 1.1}cm`;

            return (
              <div className="grid grid-cols-4 border-b-2 border-black" key={row.id}>
                {row.cells.map((cell, cellIndex) => (
                  <div
                    className="relative border-r-2 border-black bg-white px-2 pb-1 pt-7 text-2xl font-bold leading-8 text-black"
                    key={`${row.id}-${cellIndex}`}
                    style={{ minHeight: rowHeight, whiteSpace: "pre-wrap" }}
                  >
                    {cellIndex === 0 && row.section ? (
                      <div className="absolute left-2 top-1 text-2xl font-bold leading-none">
                        {row.section}
                      </div>
                    ) : null}
                    {cell}
                  </div>
                ))}
              </div>
            );
          })}
        </div>

        {score.notes ? (
          <div className="mt-6 whitespace-pre-wrap font-sans text-base text-black">
            {score.notes}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default ReadOnlyScore;
