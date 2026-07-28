function sanitizeFileName(value) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return "untitled";
  }

  return trimmedValue
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, " ")
    .slice(0, 80);
}

export function downloadScoreJson(score) {
  const fileName = `${sanitizeFileName(score.title || "")}.musician.json`;
  const jsonContent = JSON.stringify(score, null, 2);
  const blob = new Blob([jsonContent], {
    type: "application/json;charset=utf-8"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
