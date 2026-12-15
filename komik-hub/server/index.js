import dotenv from "dotenv";
dotenv.config({ path: "server/.env" });
import express from "express";
import cors from "cors";

const app = express();
const PORT = Number(process.env.PORT || 4000);
const MANGADEX_URL = "https://api.mangadex.org";

// Boleh lebih dari satu origin, pisahkan dengan koma. Contoh:
// FRONTEND_ORIGIN=https://komik-hub.vercel.app,http://localhost:5173
const ALLOWED_ORIGINS = (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
  .split(",").map(s => s.trim().replace(/\/$/, "")).filter(Boolean);

app.use(cors({
  origin(origin, cb) {
    if (!origin || ALLOWED_ORIGINS.includes("*") || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    cb(new Error(`Origin ${origin} tidak diizinkan. Tambahkan ke FRONTEND_ORIGIN.`));
  }
}));

app.get("/api/health", (_req, res) =>
  res.json({ ok: true, service: "KomikHub backend", source: "MangaDex API", origins: ALLOWED_ORIGINS })
);

// Proxy GET ke API resmi MangaDex (hanya path yang dibutuhkan aplikasi)
const ALLOWED_PATHS = [/^\/manga(\/|$)/, /^\/at-home\/server\//];

app.use("/api/mangadex", async (req, res) => {
  if (req.method !== "GET") return res.status(405).json({ message: "Hanya GET yang diizinkan." });
  if (!ALLOWED_PATHS.some(re => re.test(req.path))) return res.status(404).json({ message: "Path tidak diizinkan." });
  const qs = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
  try {
    const upstream = await fetch(`${MANGADEX_URL}${req.path}${qs}`, {
      headers: { accept: "application/json", "user-agent": "KomikHub/2.0" }
    });
    const body = await upstream.text();
    res.status(upstream.status).type(upstream.headers.get("content-type") || "application/json").send(body);
  } catch (error) {
    res.status(502).json({ message: `MangaDex tidak dapat dihubungi. Detail: ${error.message}` });
  }
});

app.listen(PORT, () => console.log(`KomikHub backend berjalan di http://localhost:${PORT}`));
