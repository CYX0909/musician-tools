import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { readPublicDriveJsonFile } from "./googleDriveService";

const OFFICIAL_SCORES_COLLECTION = "officialScores";

function normalizeSearchTerm(value) {
  return String(value || "")
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase();
}

function createSearchTerms(score) {
  const values = [score.title, ...(score.aliases || []), ...(score.tags || [])];
  return [...new Set(values.map(normalizeSearchTerm).filter(Boolean))];
}

export function createOfficialScoreIndex(score, driveFileId) {
  return {
    songId: score.songId,
    title: score.title || "未命名歌曲",
    aliases: Array.isArray(score.aliases) ? score.aliases : [],
    artist: score.artist || "",
    keyInfo: score.keyInfo || "Key: C",
    tags: Array.isArray(score.tags) ? score.tags : [],
    searchTerms: createSearchTerms(score),
    driveFileId,
    libraryType: "official",
    visibility: "public",
    lineSearchEnabled: Boolean(score.lineSearchEnabled),
    updatedAt: score.updatedAt || new Date().toISOString()
  };
}

export async function upsertOfficialScoreIndex(score, driveFileId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  await setDoc(
    doc(db, OFFICIAL_SCORES_COLLECTION, score.songId),
    createOfficialScoreIndex(score, driveFileId)
  );
}

export async function deleteOfficialScoreIndex(songId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  await deleteDoc(doc(db, OFFICIAL_SCORES_COLLECTION, songId));
}

export async function getPublicOfficialScore(songId) {
  if (!db) {
    throw new Error("Firestore is not configured.");
  }

  const indexSnapshot = await getDoc(doc(db, OFFICIAL_SCORES_COLLECTION, songId));

  if (!indexSnapshot.exists()) {
    return null;
  }

  const index = indexSnapshot.data();
  const isPublicOfficialScore =
    index.libraryType === "official" &&
    index.visibility === "public" &&
    index.lineSearchEnabled === true;

  if (!isPublicOfficialScore) {
    return null;
  }

  const score = await readPublicDriveJsonFile(index.driveFileId);
  return { index, score };
}
