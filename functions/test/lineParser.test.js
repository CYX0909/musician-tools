import test from "node:test";
import assert from "node:assert/strict";
import { getSongQueryFromEvent, normalizeSearchText } from "../src/lineParser.js";

const botUserId = "Ubot";

test("私訊會清理空白並回傳歌名", () => {
  const event = {
    type: "message",
    source: { type: "user" },
    message: { type: "text", text: "  何等　恩典  " }
  };

  assert.equal(getSongQueryFromEvent(event, botUserId), "何等 恩典");
});

test("群組標記 Bot 後會移除標記並取得歌名", () => {
  const event = {
    type: "message",
    source: { type: "group" },
    message: {
      type: "text",
      text: "@Musician Tools 何等恩典",
      mention: {
        mentionees: [{ type: "user", userId: botUserId, index: 0, length: 15 }]
      }
    }
  };

  assert.equal(getSongQueryFromEvent(event, botUserId), "何等恩典");
});

test("群組未標記 Bot 時不回覆", () => {
  const event = {
    type: "message",
    source: { type: "group" },
    message: { type: "text", text: "何等恩典" }
  };

  assert.equal(getSongQueryFromEvent(event, botUserId), null);
});

test("搜尋文字正規化會忽略英文字母大小寫", () => {
  assert.equal(normalizeSearchText("  Amazing   Grace "), "amazing grace");
});
