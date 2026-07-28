export function createEmptyScore() {
  const now = new Date().toISOString();

  return {
    schemaVersion: 1,
    appVersion: "1.0.0",

    songId: crypto.randomUUID(),
    title: "未命名歌曲",
    aliases: [],
    artist: "",
    tags: [],

    keyInfo: "Key: C",
    timeSignature: "4/4",
    tempo: "",
    notes: "",

    visibility: "private",
    libraryType: "personal",
    lineSearchEnabled: false,

    ownerUid: null,
    ownerEmail: "",

    officialLibrary: {
      enabled: false,
      publishedByUid: "",
      publishedByEmail: "",
      publishedAt: null
    },

    createdAt: now,
    updatedAt: now,

    rows: [
      createEmptyRow(),
      createEmptyRow(),
      createEmptyRow(),
      createEmptyRow()
    ]
  };
}

export function createEmptyRow() {
  return {
    id: crypto.randomUUID(),
    type: "grid",
    section: "",
    cells: ["", "", "", ""],
    height: 1.1,
    align: "left"
  };
}
