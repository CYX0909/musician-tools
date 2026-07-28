import crypto from "node:crypto";
import express from "express";
import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { onRequest } from "firebase-functions/v2/https";
import { getSongQueryFromEvent, normalizeSearchText } from "./lineParser.js";

const LINE_REPLY_URL = "https://api.line.me/v2/bot/message/reply";
const MAX_SEARCH_RESULTS = 5;

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();
const app = express();

function getRequiredConfig() {
  const config = {
    channelSecret: process.env.LINE_CHANNEL_SECRET,
    channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
    botUserId: process.env.LINE_BOT_USER_ID,
    publicSiteUrl: process.env.PUBLIC_SITE_URL
  };

  if (
    !config.channelSecret ||
    !config.channelAccessToken ||
    !config.botUserId ||
    !config.publicSiteUrl
  ) {
    throw new Error("LINE Bot 環境變數尚未完整設定。");
  }

  return {
    ...config,
    publicSiteUrl: config.publicSiteUrl.replace(/\/+$/, "")
  };
}

export function isValidLineSignature(rawBody, signature, channelSecret) {
  if (!rawBody || !signature || !channelSecret) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac("sha256", channelSecret)
    .update(rawBody)
    .digest("base64");
  const expectedBuffer = Buffer.from(expectedSignature);
  const actualBuffer = Buffer.from(signature);

  return (
    expectedBuffer.length === actualBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, actualBuffer)
  );
}

function getSearchScore(score, query) {
  const terms = [score.title, ...(score.aliases || []), ...(score.tags || [])]
    .map(normalizeSearchText)
    .filter(Boolean);

  if (terms.some((term) => term === query)) {
    return 3;
  }

  if (terms.some((term) => term.startsWith(query))) {
    return 2;
  }

  return terms.some((term) => term.includes(query)) ? 1 : 0;
}

export async function searchOfficialScores(firestore, query) {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return [];
  }

  const snapshot = await firestore
    .collection("officialScores")
    .where("libraryType", "==", "official")
    .where("visibility", "==", "public")
    .where("lineSearchEnabled", "==", true)
    .where("searchTerms", "array-contains", normalizedQuery)
    .limit(MAX_SEARCH_RESULTS)
    .get();

  return snapshot.docs
    .map((scoreDocument) => ({
      songId: scoreDocument.id,
      ...scoreDocument.data(),
      searchScore: getSearchScore(scoreDocument.data(), normalizedQuery)
    }))
    .filter((score) => score.searchScore > 0)
    .sort((first, second) => {
      if (second.searchScore !== first.searchScore) {
        return second.searchScore - first.searchScore;
      }

      return String(first.title || "").localeCompare(String(second.title || ""), "zh-Hant");
    })
    .slice(0, MAX_SEARCH_RESULTS);
}

export function createReplyText(query, scores, publicSiteUrl) {
  if (scores.length === 0) {
    return `找不到「${query}」的樂譜。\n請嘗試輸入完整歌名或常見別名。`;
  }

  const formatScore = (score) => {
    const url = `${publicSiteUrl}/songs/${encodeURIComponent(score.songId)}`;
    return `找到樂譜：${score.title}\nKey: ${score.keyInfo || "-"}\n查看樂譜：${url}`;
  };

  if (scores.length === 1) {
    return formatScore(scores[0]);
  }

  return `找到以下樂譜：\n\n${scores
    .map((score, index) => `${index + 1}. ${formatScore(score)}`)
    .join("\n\n")}`;
}

async function replyMessage(replyToken, text, channelAccessToken) {
  const response = await fetch(LINE_REPLY_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${channelAccessToken}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      replyToken,
      messages: [{ type: "text", text }]
    })
  });

  if (!response.ok) {
    throw new Error(`LINE 回覆失敗：${response.status} ${await response.text()}`);
  }
}

async function handleLineEvent(event, config) {
  const query = getSongQueryFromEvent(event, config.botUserId);

  if (!query || !event.replyToken) {
    return;
  }

  const scores = await searchOfficialScores(db, query);
  const text = createReplyText(query, scores, config.publicSiteUrl);
  await replyMessage(event.replyToken, text, config.channelAccessToken);
}

app.post("/line/webhook", async (request, response) => {
  let config;

  try {
    config = getRequiredConfig();
  } catch (error) {
    console.error("LINE Bot 設定錯誤。", error);
    response.status(500).send("LINE Bot is not configured.");
    return;
  }

  const rawBody = request.rawBody;
  const signature = request.get("x-line-signature");

  if (!isValidLineSignature(rawBody, signature, config.channelSecret)) {
    response.status(401).send("Invalid LINE signature.");
    return;
  }

  let payload;

  try {
    payload = JSON.parse(rawBody.toString("utf8"));
  } catch (error) {
    console.error("LINE webhook JSON 格式錯誤。", error);
    response.status(400).send("Invalid JSON body.");
    return;
  }

  const results = await Promise.allSettled(
    (payload.events || []).map((event) => handleLineEvent(event, config))
  );

  for (const result of results) {
    if (result.status === "rejected") {
      console.error("LINE webhook event 處理失敗。", result.reason);
    }
  }

  response.status(200).send("OK");
});

export const lineWebhook = onRequest(
  { region: "asia-east1", timeoutSeconds: 60 },
  app
);
