// Vercel Serverless Function: meneruskan GET /api/mangadex/* ke API resmi MangaDex
const ALLOWED = [/^manga(\/|$)/, /^at-home\/server\//];

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ message: "Hanya GET yang diizinkan." });

  let path = [].concat(req.query?.path ?? req.query?.["...path"] ?? req.query?.___path ?? []).join("/");
  if (!path) {
    const m = (req.url || "").split("?")[0].match(/^.*?mangadex\/(.*)$/);
    path = m ? m[1] : "";
  }
  path = path.replace(/^\/+/, "");
  // Alamat tes: buka /api/mangadex/ping untuk memastikan versi kode yang sedang jalan
  if (path === "ping") return res.status(200).json({ ok: true, version: 5, queryKeys: Object.keys(req.query || {}) });
  if (!ALLOWED.some(re => re.test(path))) return res.status(404).json({ message: `Path tidak diizinkan: "${path}" (url: ${req.url})` });

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(req.query)) {
    if (key === "path" || /^[._]/.test(key)) continue; // buang parameter internal Vercel
    for (const v of [].concat(value)) params.append(key, v);
  }
  const qs = params.toString() ? `?${params}` : "";

  try {
    const upstream = await fetch(`https://api.mangadex.org/${path}${qs}`, {
      headers: { accept: "application/json", "user-agent": "KomikHub/2.0" }
    });
    const body = await upstream.text();
    if (upstream.ok && path.startsWith("manga")) res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    res.status(upstream.status).setHeader("Content-Type", upstream.headers.get("content-type") || "application/json").send(body);
  } catch (error) {
    res.status(502).json({ message: `MangaDex tidak dapat dihubungi. Detail: ${error.message}` });
  }
}
