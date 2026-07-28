import { createPlainTextExport } from "../utils/plainTextExport";
import { cmToPt } from "../utils/unitConverter";

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatCellContent(row, cell, cellIndex) {
  const section = cellIndex === 0 && row.section ? `<strong>${escapeHtml(row.section)}</strong><br>` : "";
  const content = escapeHtml(cell).replace(/\n/g, "<br>");
  return `${section}${content}`;
}

export function createGoogleDocsHtml(score) {
  const headerHtml = `
    <div style="font-family:Arial,sans-serif;margin-bottom:12pt;">
      <span style="font-size:18pt;font-weight:700;">${escapeHtml(score.title || "未命名歌曲")}</span>
      <span style="float:right;font-size:18pt;font-weight:700;">${escapeHtml(score.keyInfo || "Key: C")}</span>
    </div>
  `;

  const rowsHtml = score.rows
    .map((row) => {
      const heightPt = cmToPt(Number(row.height) || 1.1).toFixed(2);
      const cellsHtml = row.cells
        .map(
          (cell, cellIndex) => `
            <td style="border:1px solid #000;padding:4pt;width:25%;vertical-align:top;font-size:14pt;line-height:1.25;white-space:normal;">
              ${formatCellContent(row, cell, cellIndex)}
            </td>
          `
        )
        .join("");

      return `<tr style="height:${heightPt}pt;">${cellsHtml}</tr>`;
    })
    .join("");

  return `
    ${headerHtml}
    <table style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif;color:#000;">
      ${rowsHtml}
    </table>
  `;
}

export async function copyGoogleDocsHtml(score) {
  const html = createGoogleDocsHtml(score);
  const plainText = createPlainTextExport(score);

  if (!navigator.clipboard) {
    throw new Error("Clipboard API is not available.");
  }

  if (window.ClipboardItem) {
    const clipboardItem = new ClipboardItem({
      "text/html": new Blob([html], { type: "text/html" }),
      "text/plain": new Blob([plainText], { type: "text/plain" })
    });

    await navigator.clipboard.write([clipboardItem]);
    return;
  }

  await navigator.clipboard.writeText(plainText);
}
