import React, {useEffect, useMemo, useState} from "react";
import {Search, BookOpen, Bookmark, Clock3, Compass, ChevronLeft, ChevronRight, X, ExternalLink, Layers, Globe2, SlidersHorizontal, History, Play, Check, ArrowUpDown} from "lucide-react";
import {searchManga, getChapters, getPages, PROVIDERS, DEFAULT_PROVIDER} from "./api";

const sources = [
  {name:"Consumet API",type:"Backend self-hosted",detail:"Penghubung katalog dan reader dari provider manga yang dikonfigurasi.",url:"https://github.com/consumet/api.consumet.org",integrated:true},
  {name:"MANGA Plus",type:"Situs resmi",detail:"Rilisan manga resmi dari Shueisha.",url:"https://mangaplus.shueisha.co.jp/"},
  {name:"WEBTOON",type:"Situs resmi",detail:"Komik digital dan webtoon.",url:"https://www.webtoons.com/"},
  {name:"KADOCOMI",type:"Situs resmi",detail:"Katalog manga dari KADOKAWA.",url:"https://comic-walker.com/"},
  {name:"Azuki",type:"Situs resmi",detail:"Layanan baca manga berlisensi.",url:"https://www.azuki.co/"}
];
const readJSON=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}};
const saveJSON=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
export default function App(){
  const [items,setItems]=useState([]),[query,setQuery]=useState(""),[activeQuery,setActiveQuery]=useState("");
  const [sort,setSort]=useState("popular"),[loading,setLoading]=useState(true),[error,setError]=useState("");
  const [selected,setSelected]=useState(null),[chapters,setChapters]=useState([]),[chapter,setChapter]=useState(null),[pages,setPages]=useState([]);
  const [pageIndex,setPageIndex]=useState(0),[busy,setBusy]=useState(false);
  const [saved,setSaved]=useState(()=>readJSON("komikhub-saved",[]));
  const [history,setHistory]=useState(()=>readJSON("komikhub-history",[]));
  const [tab,setTab]=useState("discover"),[showSources,setShowSources]=useState(false);
  const [provider,setProvider]=useState(DEFAULT_PROVIDER),[showFilters,setShowFilters]=useState(false);
  async function load(q=activeQuery,s=sort,p=provider){
    setLoading(true);setError("");
    try{setItems(q.trim()?await searchManga({q,order:s,provider:p}):[]);}
    catch(e){setError(e.message+" Periksa koneksi internet atau coba lagi.");}
    finally{setLoading(false);}
  }
  useEffect(()=>{setLoading(false);},[]);
  function doSearch(e){e?.preventDefault();setActiveQuery(query);setTab("discover");load(query,sort,provider);}
  function toggleSave(m){const next=saved.some(x=>x.id===m.id)?saved.filter(x=>x.id!==m.id):[...saved,m];setSaved(next);saveJSON("komikhub-saved",next);}
  function addHistory(m,c,page=0){
    const record={manga:m,chapter:c,page,updatedAt:Date.now()};
    const next=[record,...history.filter(x=>x.manga.id!==m.id)];
    setHistory(next);saveJSON("komikhub-history",next);
  }
  async function openManga(m){setSelected(m);setChapter(null);setPages([]);setBusy(true);setError("");try{const list=await getChapters(m.id,"en",m.provider||provider);setChapters(list);}catch(e){setError(e.message);}finally{setBusy(false);}}
  async function openChapter(c,startPage=0){setChapter(c);setPageIndex(startPage);setBusy(true);setError("");try{const p=await getPages(c.id,selected?.provider||provider);setPages(p);addHistory(selected,c,startPage);}catch(e){setError(e.message);}finally{setBusy(false);}}
  async function resumeReading(record){
    await openManga(record.manga);
    const list=await getChapters(record.manga.id,"en",record.manga.provider||provider).catch(()=>[]);
    const match=list.find(c=>c.id===record.chapter.id);
    if(match){setSelected(record.manga);setChapters(list);await openChapter(match,record.page||0);}
  }
  function changePage(next){const p=Math.max(0,Math.min(pages.length-1,next));setPageIndex(p);if(selected&&chapter)addHistory(selected,chapter,p);}
  const visible=useMemo(()=>tab==="saved"?saved:tab==="history"?history.map(x=>x.manga):items,[tab,saved,history,items]);

  return <div className="app">
    <header className="topbar"><div className="brand" onClick={()=>{setSelected(null);setChapter(null);setTab("discover")}}><span className="brand-icon"><BookOpen size={21}/></span><span>komik<span className="accent">hub</span></span></div>
      <nav><button className={tab==="discover"?"nav active":"nav"} onClick={()=>{setTab("discover");setSelected(null)}}><Compass size={16}/> Discover</button><button className={tab==="saved"?"nav active":"nav"} onClick={()=>{setTab("saved");setSelected(null)}}><Bookmark size={16}/> Library</button><button className={tab==="history"?"nav active":"nav"} onClick={()=>{setTab("history");setSelected(null)}}><History size={16}/> History</button><button className="nav" onClick={()=>setShowSources(true)}><Globe2 size={16}/> Sources</button></nav>
      <form className="search" onSubmit={doSearch}><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari judul manga..."/><button type="submit">Cari</button></form>
    </header>
    <main>
      {!selected&&<><section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="dot"/> YOUR MANGA LIBRARY</div><h1>Satu tempat untuk<br/><span>petualangan tanpa batas.</span></h1><p>Temukan manga, simpan bacaan favorit, dan lanjutkan chapter dari satu reader.</p><button className="primary" onClick={()=>document.getElementById("catalog")?.scrollIntoView({behavior:"smooth"})}>Jelajahi manga <ChevronRight size={17}/></button></div><div className="hero-art"><div className="orbit o1"/><div className="orbit o2"/><div className="book-illus"><BookOpen size={82} strokeWidth={1.2}/><span>READ<br/>MORE</span></div><div className="float-tag tag1">MANGA</div><div className="float-tag tag2">世界へ</div></div></section>
      <section className="source-strip"><div><span className="source-mark"><Layers size={18}/></span><div><b>Multi-source hub</b><small>Consumet backend + beberapa provider manga dan pintasan ke platform resmi</small></div></div><button onClick={()=>setShowSources(true)}>Lihat semua source <ExternalLink size={14}/></button></section>
      {history.length>0&&tab==="discover"&&<section className="continue-section"><div className="continue-head"><div><div className="eyebrow">PICK UP WHERE YOU LEFT OFF</div><h2>Lanjutkan membaca</h2></div><button onClick={()=>setTab("history")}>Lihat riwayat <ChevronRight size={15}/></button></div><div className="continue-card" onClick={()=>resumeReading(history[0])}><div className="continue-cover">{history[0].manga.cover&&<img referrerPolicy="no-referrer" src={history[0].manga.cover}/>}</div><div><b>{history[0].manga.title}</b><p>Terakhir dibaca · Chapter {history[0].chapter.chapter} · Halaman {history[0].page+1}</p><span><Play size={13}/> Buka manga</span></div></div></section>}
      <section id="catalog" className="catalog"><div className="section-head"><div><div className="eyebrow">THE COLLECTION</div><h2>{tab==="saved"?"Library kamu":tab==="history"?"Riwayat membaca":activeQuery?`Hasil untuk “${activeQuery}”`:"Jelajahi manga"}</h2><p>{tab==="saved"?"Daftar manga yang kamu simpan.":tab==="history"?"Manga yang pernah kamu baca di perangkat ini.":"Cari judul manga dari provider yang tersedia."}</p></div><div className="catalog-actions">{tab==="discover"&&<><button className="filter-btn" onClick={()=>setShowFilters(!showFilters)}><SlidersHorizontal size={14}/> Filter</button><div className="sort"><button className={sort==="popular"?"chosen":""} onClick={()=>{setSort("popular");load(activeQuery,"popular",provider)}}>Popular</button><button className={sort==="latest"?"chosen":""} onClick={()=>{setSort("latest");load(activeQuery,"latest",provider)}}>Terbaru</button></div></>}</div></div>
        {showFilters&&<div className="filter-panel"><label>Provider manga<select value={provider} onChange={e=>{setProvider(e.target.value);setItems([]);setActiveQuery("");setQuery("")}}>{PROVIDERS.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><small>Provider diproses oleh server Consumet yang kamu jalankan sendiri. Cari judul setelah memilih provider.</small></div>}
        {error&&<div className="error">{error}</div>}
        {loading&&tab==="discover"?<div className="loading">Memuat katalog manga...</div>:visible.length===0?<div className="empty">{tab==="saved"?"Belum ada manga tersimpan.":tab==="history"?"Kamu belum membaca manga.":"Masukkan judul manga di kolom pencarian untuk mulai menjelajah."}</div>:<div className="grid">{visible.map(m=><article className="manga-card" key={m.id} onClick={()=>openManga(m)}><div className="cover">{m.cover?<img referrerPolicy="no-referrer" src={m.cover} alt={m.title} loading="lazy"/>:<div className="no-cover"><BookOpen size={32}/></div>}<button className={"save "+(saved.some(x=>x.id===m.id)?"saved":"")} onClick={e=>{e.stopPropagation();toggleSave(m)}}><Bookmark size={16} fill={saved.some(x=>x.id===m.id)?"currentColor":"none"}/></button></div><div className="card-info"><h3>{m.title}</h3><p>{m.status||"Unknown"} {m.year?`· ${m.year}`:""} · {m.source}</p><div className="tags">{m.tags.slice(0,2).map(t=><span key={t.id||t}>{t.name||t}</span>)}</div></div></article>)}</div>}
      </section></>}
      {selected&&!chapter&&<section className="detail"><button className="back" onClick={()=>setSelected(null)}><ChevronLeft size={17}/> Kembali ke katalog</button><div className="detail-main"><div className="detail-cover">{selected.cover?<img referrerPolicy="no-referrer" src={selected.cover} alt={selected.title}/>:<BookOpen/>}</div><div className="detail-copy"><div className="eyebrow">MANGA CATALOG</div><h1>{selected.title}</h1><p className="desc">{selected.description}</p><div className="meta">{selected.status||"Unknown"} {selected.year?` · ${selected.year}`:""} · Source: {selected.provider}</div><button className="primary" onClick={()=>toggleSave(selected)}><Bookmark size={16}/> {saved.some(x=>x.id===selected.id)?"Hapus dari library":"Simpan ke library"}</button><h3 className="chapter-title">Daftar chapter <small>({chapters.length})</small></h3>{busy?<p>Memuat chapter...</p>:chapters.length===0?<p className="desc">Chapter tidak tersedia di MangaDex. Biasanya karena judul ini berlisensi resmi dan hanya dibaca di platform resminya. <a href={`https://mangadex.org/title/${selected.id}`} target="_blank" rel="noreferrer">Lihat halaman judul ini di MangaDex</a> untuk tautan resminya.</p>:<div className="chapter-list">{chapters.map(c=><button key={c.id} onClick={()=>openChapter(c)}><span>Chapter {c.chapter}{c.title?` — ${c.title}`:""}{c.lang?` · ${c.lang.toUpperCase()}`:""}</span><ChevronRight size={16}/></button>)}</div>}</div></div></section>}
      {selected&&chapter&&<section className="reader"><div className="reader-top"><button className="back" onClick={()=>setChapter(null)}><ChevronLeft size={17}/> Daftar chapter</button><b>{selected.title} · Chapter {chapter.chapter}</b><button className="icon-btn" onClick={()=>{setSelected(null);setChapter(null)}}><X/></button></div>{busy?<div className="loading">Memuat halaman...</div>:<><div className="reader-page">{pages.length>0?<img referrerPolicy="no-referrer" src={pages[pageIndex]} alt={`Halaman ${pageIndex+1}`} onError={e=>e.currentTarget.style.display="none"}/>:<p>Halaman tidak tersedia.</p>}</div><div className="reader-controls"><button disabled={pageIndex===0} onClick={()=>changePage(pageIndex-1)}><ChevronLeft/> Sebelumnya</button><span>Halaman {pages.length?pageIndex+1:0} / {pages.length}</span><button disabled={pageIndex>=pages.length-1} onClick={()=>changePage(pageIndex+1)}>Selanjutnya <ChevronRight/></button></div></>}</section>}
    </main>
    <footer><div className="brand"><span className="brand-icon"><BookOpen size={18}/></span>komik<span className="accent">hub</span></div><p>Temukan cerita. Ikuti petualangan. Baca dengan nyaman.</p><small>Reader multi-provider melalui Consumet + tautan ke platform manga resmi.</small></footer>
    {showSources&&<div className="overlay" onClick={()=>setShowSources(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">YOUR READING NETWORK</div><h2>Sumber bacaan</h2></div><button className="icon-btn" onClick={()=>setShowSources(false)}><X/></button></div><p className="modal-desc">Pilih platform untuk membuka katalog resminya. Sumber eksternal dibuka di tab baru.</p>{sources.map(s=><a className="source-item" href={s.url} target="_blank" rel="noreferrer" key={s.name}><div className="source-logo"><Globe2/></div><div><b>{s.name}</b><small>{s.detail}</small></div><span>{s.type}</span><ExternalLink size={15}/></a>)}<div className="note">Integrasi baca langsung hanya aktif untuk provider Consumet yang dikonfigurasi. Platform lain ditautkan ke situs resmi karena API dan hak distribusi berbeda. Jangan melewati login, paywall, DRM, atau batasan wilayah.</div></div></div>}
  </div>
}