// Netlify Function: meneruskan GET /api/mangadex/* ke API resmi MangaDex
const ALLOWED = [/^manga(\/|$)/, /^at-home\/server\//];
const json = (status, data) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

export default async (req) => {
  if (req.method !== "GET") return json(405, { message: "Hanya GET yang diizinkan." });

  const url = new URL(req.url);
  const m = url.pathname.match(/^.*?mangadex\/(.*)$/);
  const path = m ? m[1] : "";
  if (!ALLOWED.some(re => re.test(path))) return json(404, { message: `Path tidak diizinkan: "${path}" (url: ${url.pathname})` });

  try {
    const upstream = await fetch(`https://api.mangadex.org/${path}${url.search}`, {
      headers: { accept: "application/json", "user-agent": "KomikHub/2.0" }
    });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { "content-type": upstream.headers.get("content-type") || "application/json" }
    });
  } catch (error) {
    return json(502, { message: `MangaDex tidak dapat dihubungi. Detail: ${error.message}` });
  }
};

export const config = { path: "/api/mangadex/*" };
