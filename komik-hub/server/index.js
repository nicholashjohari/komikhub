import dotenv from "dotenv";
dotenv.config({path:"server/.env"});
import express from "express";
import cors from "cors";

const app = express();
const PORT = Number(process.env.PORT || 4000);
const CONSUMET_URL = (process.env.CONSUMET_API_URL || "http://localhost:3000").replace(/\/$/, "");
const ALLOWED_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json());

app.get("/api/health", (_req,res)=>res.json({ok:true,service:"KomikHub backend",consumet:CONSUMET_URL}));
app.use("/api/consumet", async (req,res)=>{
  const target = `${CONSUMET_URL}/manga${req.path}${req.url.includes("?") ? `?${req.url.split("?")[1]}` : ""}`;
  try {
    const upstream = await fetch(target, {headers:{accept:"application/json"}});
    const body = await upstream.text();
    res.status(upstream.status).type(upstream.headers.get("content-type") || "application/json").send(body);
  } catch (error) {
    res.status(502).json({error:"Consumet API tidak dapat dihubungi.",message:`Pastikan Consumet aktif di ${CONSUMET_URL}. Detail: ${error.message}`});
  }
});

app.listen(PORT,()=>console.log(`KomikHub backend berjalan di http://localhost:${PORT}`));
