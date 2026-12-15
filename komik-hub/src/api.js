const API_BASE = import.meta.env.VITE_BACKEND_URL || "";
const COVER_BASE = "https://uploads.mangadex.org/covers";

export const PROVIDERS = [{ id: "mangadex", name: "MangaDex" }];
export const DEFAULT_PROVIDER = "mangadex";

async function request(path) {
  let response;
  try { response = await fetch(`${API_BASE}/api/mangadex${path}`); }
  catch { throw new Error("Backend KomikHub tidak dapat dihubungi. Pastikan backend sudah berjalan dan VITE_BACKEND_URL benar."); }
  const type = response.headers.get("content-type") || "";
  if (!type.includes("application/json")) {
    throw new Error(response.status === 404
      ? "Backend KomikHub tidak ditemukan (404). Pastikan backend sudah di-deploy dan VITE_BACKEND_URL mengarah ke URL backend."
      : `Respons server bukan JSON (${response.status}).`);
  }
  const body = await response.json();
  if (!response.ok) {
    const detail = body.message || body.errors?.[0]?.detail || "";
    throw new Error(detail || `Permintaan API gagal (${response.status}).`);
  }
  return body;
}

const pick = (obj, lang = "en") => {
  if (!obj || typeof obj !== "object") return "";
  return obj[lang] || obj.en || obj["ja-ro"] || Object.values(obj)[0] || "";
};

function normalizeManga(m, provider = DEFAULT_PROVIDER) {
  const a = m.attributes || {};
  const coverRel = (m.relationships || []).find(r => r.type === "cover_art");
  const fileName = coverRel?.attributes?.fileName;
  return {
    id: m.id,
    title: pick(a.title) || pick(a.altTitles?.[0]) || "Untitled",
    description: pick(a.description) || "Deskripsi belum tersedia.",
    status: a.status || "Unknown",
    year: a.year || "",
    cover: fileName ? `${COVER_BASE}/${m.id}/${fileName}.512.jpg` : "",
    tags: (a.tags || []).map(t => ({ id: t.id, name: pick(t.attributes?.name) })).filter(t => t.name).slice(0, 5),
    source: provider,
    provider
  };
}

export async function searchManga({ q = "", limit = 24, page = 1, order = "popular" }) {
  if (!q.trim()) throw new Error("Masukkan judul manga untuk mencari.");
  const params = new URLSearchParams();
  params.set("title", q.trim());
  params.set("limit", String(limit));
  params.set("offset", String((page - 1) * limit));
  params.append("includes[]", "cover_art");
  params.append("contentRating[]", "safe");
  params.append("contentRating[]", "suggestive");
  params.set(order === "latest" ? "order[latestUploadedChapter]" : "order[followedCount]", "desc");
  const data = await request(`/manga?${params}`);
  return (data.data || []).map(m => normalizeManga(m));
}

export async function getMangaInfo(mangaId, provider = DEFAULT_PROVIDER) {
  const data = await request(`/manga/${encodeURIComponent(mangaId)}?includes[]=cover_art`);
  return { ...normalizeManga(data.data, provider), chapters: await getChapters(mangaId) };
}

async function fetchChapters(mangaId, languages) {
  const all = [];
  for (let offset = 0; offset < 3000; offset += 500) {
    const params = new URLSearchParams();
    for (const l of languages) params.append("translatedLanguage[]", l);
    params.set("limit", "500");
    params.set("offset", String(offset));
    params.set("includeExternalUrl", "0");
    params.append("order[chapter]", "asc");
    const data = await request(`/manga/${encodeURIComponent(mangaId)}/feed?${params}`);
    all.push(...(data.data || []));
    if (offset + 500 >= (data.total || 0)) break;
  }
  return all.filter(c => c.attributes?.pages > 0).map(c => ({
    id: c.id,
    chapter: c.attributes.chapter ?? "?",
    title: c.attributes.title || "",
    lang: c.attributes.translatedLanguage || "",
    volume: c.attributes.volume || "",
    pages: c.attributes.pages || 0,
    published: c.attributes.publishAt || ""
  }));
}

// Coba Inggris + Indonesia dulu; kalau kosong, coba semua bahasa.
export async function getChapters(mangaId, language = "en") {
  const preferred = [...new Set([language, "en", "id"])];
  const list = await fetchChapters(mangaId, preferred);
  return list.length ? list : fetchChapters(mangaId, []);
}

export async function getPages(chapterId) {
  const data = await request(`/at-home/server/${encodeURIComponent(chapterId)}`);
  const base = data.baseUrl;
  const { hash, data: files = [] } = data.chapter || {};
  return files.map(f => `${base}/data/${hash}/${f}`);
}
