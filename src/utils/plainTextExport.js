function formatHeaderLine(label, value) {
  return `${label}${value || ""}`;
}

function formatRow(row) {
  const cells = row.cells.map((cell) => String(cell || "").trim());
  return `| ${cells.join(" | ")} |`;
}

export function createPlainTextExport(score) {
  const lines = [
    formatHeaderLine("歌曲：", score.title),
    formatHeaderLine("作者：", score.artist),
    score.keyInfo || "Key: C",
    formatHeaderLine("Tempo: ", score.tempo),
    formatHeaderLine("Time: ", score.timeSignature),
    ""
  ];

  score.rows.forEach((row) => {
    const section = String(row.section || "").trim();

    if (section) {
      lines.push(`[${section}]`);
    }

    lines.push(formatRow(row));
  });

  const notes = String(score.notes || "").trim();

  if (notes) {
    lines.push("", "備註：", notes);
  }

  return lines.join("\n");
}
