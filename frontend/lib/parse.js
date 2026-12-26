// Client-side parsers that turn raw pipeline output into structured UI data.

const clean = (s = "") => s.replace(/\r\n/g, "\n").trim();

export function parseCritic(raw = "") {
  const text = clean(raw);
  const scoreMatch = text.match(/Score\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*\/\s*10/i);
  const score = scoreMatch ? Math.min(10, parseFloat(scoreMatch[1])) : null;

  const grabList = (startRe, endRe) => {
    const start = text.search(startRe);
    if (start === -1) return [];
    const rest = text.slice(start).replace(startRe, "");
    const end = endRe ? rest.search(endRe) : -1;
    const block = end === -1 ? rest : rest.slice(0, end);
    return block
      .split("\n")
      .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
      .filter(Boolean);
  };

  const strengths = grabList(/Strengths\s*:?/i, /Areas\s+to\s+Improve\s*:?/i);
  const improvements = grabList(/Areas\s+to\s+Improve\s*:?/i, /One\s+line\s+verdict\s*:?/i);
  const verdictMatch = text.match(/One\s+line\s+verdict\s*:?\s*([\s\S]*)$/i);
  const verdict = verdictMatch ? verdictMatch[1].trim().split("\n")[0] : "";

  return {
    raw: text,
    score,
    strengths,
    improvements,
    verdict,
    structured: Boolean(scoreMatch || strengths.length || improvements.length || verdict),
  };
}

export function parseSearchResults(raw = "") {
  const text = clean(raw);
  if (!text) return [];
  const blocks = text.split(/\n\s*-{3,}\s*\n/);
  const results = [];
  for (const block of blocks) {
    const title = block.match(/Title\s*:\s*(.+)/i)?.[1]?.trim();
    const url = block.match(/URL\s*:\s*(https?:\/\/\S+)/i)?.[1]?.trim();
    const snippet = block.match(/Snippet\s*:\s*([\s\S]*)/i)?.[1]?.trim();
    if (title || url) {
      results.push({
        title: title || url || "Untitled source",
        url: url || "",
        snippet: snippet || "",
      });
    }
  }
  return results;
}

export function extractSources(searchRaw, scrapedRaw, reportRaw) {
  const parsed = parseSearchResults(searchRaw);
  const seen = new Set();
  const sources = [];
  const add = (url, title = "", snippet = "") => {
    const u = url.replace(/[).,;]+$/, "");
    if (!seen.has(u)) {
      seen.add(u);
      sources.push({ url: u, title: title || prettifyUrl(u), snippet });
    }
  };
  parsed.forEach((r) => r.url && add(r.url, r.title, r.snippet));

  const urlRe = /https?:\/\/[^\s)<>"'\]]+/g;
  for (const chunk of [scrapedRaw, reportRaw]) {
    for (const url of clean(chunk).match(urlRe) || []) add(url);
  }
  return sources;
}

export function prettifyUrl(url = "") {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "") + (u.pathname !== "/" ? u.pathname : "");
  } catch {
    return url;
  }
}

export function wordCount(text = "") {
  return clean(text).split(/\s+/).filter(Boolean).length;
}

export function readingMinutes(text = "") {
  return Math.max(1, Math.round(wordCount(text) / 200));
}

export function relativeTime(iso) {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Math.max(0, Date.now() - then);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(then).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
