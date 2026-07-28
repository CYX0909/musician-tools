export function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase();
}

function removeBotMentions(text, mentionees, botUserId) {
  const botMentions = mentionees
    .filter((mention) => mention.type === "user" && mention.userId === botUserId)
    .sort((first, second) => second.index - first.index);

  let result = text;

  for (const mention of botMentions) {
    if (Number.isInteger(mention.index) && Number.isInteger(mention.length)) {
      result = `${result.slice(0, mention.index)}${result.slice(mention.index + mention.length)}`;
    }
  }

  return result;
}

export function getSongQueryFromEvent(event, botUserId) {
  if (
    event?.type !== "message" ||
    event.message?.type !== "text" ||
    typeof event.message.text !== "string"
  ) {
    return null;
  }

  const sourceType = event.source?.type;
  const text = event.message.text;

  if (sourceType === "user") {
    return normalizeSearchText(text) || null;
  }

  if (sourceType !== "group" && sourceType !== "room") {
    return null;
  }

  const mentionees = event.message.mention?.mentionees || [];
  const hasBotMention = mentionees.some(
    (mention) => mention.type === "user" && mention.userId === botUserId
  );

  if (!botUserId || !hasBotMention) {
    return null;
  }

  return normalizeSearchText(removeBotMentions(text, mentionees, botUserId)) || null;
}
