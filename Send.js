export default async function handler(req, res) {
if (req.method !== "POST") {
return res.status(405).json({ ok: false, error: "Method not allowed" });
}

const { webhookUrl, title, text, mentionEveryone } = req.body || {};
if (!webhookUrl || !String(webhookUrl).startsWith("http")) {
return res.status(400).json({ ok: false, error: "Invalid webhookUrl" });
}
if (!text || !String(text).trim()) {
return res.status(400).json({ ok: false, error: "Missing message text" });
}

const cleanText = String(text).trim();
const payload = {
content: mentionEveryone ? "@everyone" : "",
allowed_mentions: mentionEveryone ? { parse: ["everyone"] } : { parse: [] }
};

if (title && String(title).trim()) {
payload.embeds = [{
title: String(title).trim(),
description: cleanText,
color: 0x2563eb
}];
} else {
payload.content = mentionEveryone ? @everyone\n${cleanText}` : cleanText;
}

try {
const discordRes = await fetch(webhookUrl, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify(payload)
});

if (!discordRes.ok) {
return res.status(502).json({
ok: false,
error: Discord responded with status${discordRes.status}`
});
}

return res.status(200).json({ ok: true });
} catch {
return res.status(500).json({ ok: false, error: "Failed to reach Discord" });
}
}