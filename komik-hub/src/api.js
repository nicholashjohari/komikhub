const API_BASE = import.meta.env.VITE_BACKEND_URL || "";
export const PROVIDERS = [
  {id:"mangasee", name:"MangaSee"},
  {id:"mangakakalot", name:"MangaKakalot"},
  {id:"mangadex", name:"MangaDex (via Consumet)"}
];

async function request(path) {
  let response;
  try { response = await fetch(`${API_BASE}/api/consumet${path}`); }
  catch { throw new Error("Backend KomikHub tidak dapat dihubungi. Pastikan server backend dan Consumet sudah berjalan."); }
  if (!response.ok) {
    let detail = "";
    try { const body = await response.json(); detail = body.message || body.error || ""; } catch {}
    throw new Error(detail || `Permintaan API gagal (${response.status}).`);
  }
  return response.json();
}

const first = (...values) => values.find(v => v !== undefined && v !== null && v !== "");
const normalizeManga = (m, provider) => ({
  id: String(first(m.id, m.mangaId, m._id, "")),
  title: first(m.title, m.name, m.seriesTitle, "Untitled"),
  description: first(m.description, m.synopsis, "Deskripsi belum tersedia."),
  status: first(m.status, m.statusText, "Unknown"),
  year: first(m.year, m.releaseDate, ""),
  cover: first(m.image, m.cover, m.thumbnail, m.poster, ""),
  tags: (m.genres || m.tags || []).map(t => typeof t === "string" ? ({id:t,name:t}) : ({id:first(t.id,t.name),name:first(t.name,t.title)})).filter(t=>t.name).slice(0,5),
  source: provider,
  provider
});

export async function searchManga({q="", limit=24, page=1, order="popular", provider="mangasee"}) {
  if (!q.trim()) throw new Error("Masukkan judul manga untuk mencari katalog dari provider ini.");
  const data = await request(`/${encodeURIComponent(provider)}/${encodeURIComponent(q.trim())}?page=${page}`);
  const results = Array.isArray(data) ? data : (data.results || data.manga || data.data || []);
  return results.slice(0,limit).map(m=>normalizeManga(m,provider));
}

export async function getMangaInfo(mangaId, provider="mangasee") {
  const data = await request(`/${encodeURIComponent(provider)}/info?id=${encodeURIComponent(mangaId)}`);
  const manga = data.manga || data;
  return {
    ...normalizeManga(manga,provider),
    chapters: (data.chapters || manga.chapters || []).map(c=>({
      id:String(first(c.id,c.chapterId,c._id,"")),
      chapter:first(c.chapterNumber,c.chapter,c.number,c.title,"?"),
      title:first(c.title,""),
      volume:first(c.volume,""),
      pages:first(c.pages,0),
      published:first(c.releaseDate,c.uploadDate,c.updatedAt,"")
    }))
  };
}

export async function getChapters(mangaId, language="en", provider="mangasee") {
  const info = await getMangaInfo(mangaId,provider);
  return info.chapters;
}

export async function getPages(chapterId, provider="mangasee") {
  const data = await request(`/${encodeURIComponent(provider)}/read?chapterId=${encodeURIComponent(chapterId)}`);
  const pages = data.pages || data.chapter?.pages || data.data || [];
  return pages.map(p=>typeof p === "string" ? p : first(p.img,p.url,p.src,"")).filter(Boolean);
}
