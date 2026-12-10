export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid JSON body" });
    }
  }

  const {
    webhookUrl,
    title,
    text,
    color,
    thumbnailUrl,
    imageUrl,
    mentionEveryone
  } = body || {};

  const cleanWebhook = String(webhookUrl || "").trim();
  if (!/^https?:\/\//i.test(cleanWebhook)) {
    return res.status(400).json({ ok: false, error: "Invalid webhookUrl" });
  }

  const cleanText = String(text || "").trim();
  const cleanTitle = String(title || "").trim();
  const cleanThumb = String(thumbnailUrl || "").trim();
  const cleanImage = String(imageUrl || "").trim();

  if (!cleanText && !cleanTitle && !cleanImage && !mentionEveryone) {
    return res.status(400).json({ ok: false, error: "Empty message payload" });
  }

  const embedColor =
    typeof color === "number" && Number.isFinite(color) ? color : 0x38bdf8;

  const embed = {
    color: embedColor
  };

  if (cleanTitle) embed.title = cleanTitle.slice(0, 256);
  if (cleanText) embed.description = cleanText.slice(0, 4096);
  if (/^https?:\/\//i.test(cleanThumb)) {
    embed.thumbnail = { url: cleanThumb };
  }
  if (/^https?:\/\//i.test(cleanImage)) {
    embed.image = { url: cleanImage };
  }

  const hasEmbedContent = Boolean(
    embed.title || embed.description || embed.thumbnail || embed.image
  );

  const payload = {
    content: mentionEveryone ? "@everyone" : "",
    allowed_mentions: mentionEveryone
      ? { parse: ["everyone"] }
      : { parse: [] }
  };

  if (hasEmbedContent) {
    payload.embeds = [embed];
  } else if (mentionEveryone) {
    payload.content = "@everyone";
  }

  try {
    const discordRes = await fetch(cleanWebhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!discordRes.ok) {
      const errText = await discordRes.text().catch(() => "");
      return res.status(502).json({
        ok: false,
        error: `Discord error (${discordRes.status}): ${errText.slice(0, 140)}`
      });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ ok: false, error: "Failed to reach Discord" });
  }
}
