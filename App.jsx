import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Lock,
  X,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Instagram,
  MessageCircle,
  MessageSquare,
  Youtube,
  Twitter,
  Music2,
  Globe,
  Menu,
  ExternalLink,
  Copy,
  Trophy,
  ArrowUpRight,
  Upload,
} from "lucide-react";

/* ---------------------------------------------------------------------- */
/*  BACKEND SETUP                                                         */
/*  Pakai project Firebase yang SAMA seperti F1C Race Control - cukup     */
/*  isi DATABASE_URL yang sama, DATA_KEY sudah beda ("revline-avx-state") */
/*  jadi tidak akan bentrok datanya dengan project F1C.                   */
/* ---------------------------------------------------------------------- */

const DATABASE_URL = "https://f1c-race-control-1f893-default-rtdb.asia-southeast1.firebasedatabase.app";
const DATA_KEY = "revline-avx-state";
const STATE_URL = `${DATABASE_URL}/${DATA_KEY}.json`;
const POLL_MS = 2000;

// Upload foto pakai ImgBB (gratis, tanpa kartu kredit). Daftar akun gratis
// di https://imgbb.com, ambil API key dari https://api.imgbb.com, lalu
// tempel di sini menggantikan tulisan GANTI_API_KEY_IMGBB.
const IMGBB_API_KEY = "36612c7cf518b2c94955a50480fbf398";

const ADMIN_PASSCODE = "narzgod100";
const LOGO_SRC = "/logo.png";

const INK = "#000000";
const PANEL = "#0A0A0A";
const RED = "#E10600";
const RED_DARK = "#B80500";
const YELLOW = "#FFC400";
const MUTED = "#8A8A8A";
const MUTED_DARK = "#5C5C5C";
const LINE = "#232323";

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const SOCIAL_PLATFORMS = [
  { key: "instagram", label: "Instagram", icon: Instagram },
  { key: "tiktok", label: "TikTok", icon: Music2 },
  { key: "youtube", label: "YouTube", icon: Youtube },
  { key: "twitter", label: "X / Twitter", icon: Twitter },
  { key: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { key: "discord", label: "Discord", icon: MessageSquare },
  { key: "website", label: "Website / Lainnya", icon: Globe },
];

const emptySocials = () => ({ instagram: "", tiktok: "", youtube: "", twitter: "", whatsapp: "", discord: "", website: "" });

/* ---------------------------------------------------------------------- */
/*  DEFAULT DATA                                                          */
/* ---------------------------------------------------------------------- */

const emptyDetail = (eyebrow, title, carCode = "") => ({
  eyebrow,
  title,
  carCode,
  images: [],
  lineup: [
    { role: "SEAT 1", name: "", number: "", photo: "" },
    { role: "SEAT 2", name: "", number: "", photo: "" },
    { role: "RESERVE 1", name: "", number: "", photo: "" },
    { role: "RESERVE 2", name: "", number: "", photo: "" },
  ],
});

const defaultState = () => ({
  hero: {
    logo: "",
    eyebrow: "FR LEGENDS MOTORSPORT",
    title: "REVLINE AVX",
    tagline: "A precision-driven FR Legends Motorsport collective built for podiums, progression, and pure racing culture.",
  },
  heroStats: { stars: 4, drivers: 4, history: 3 },
  activeLeagues: [
    {
      id: "league-f1",
      tag: "F1",
      cardTitle: "AVX21 | Revline AVX F1 Team",
      cover: "",
      detail: {
        ...emptyDetail("F1 / TEAM PREVIEW", "AVX21 | Revline AVX F1 Team"),
        lineup: [
          { role: "SEAT 1", name: "Jay Marvel", number: "19", photo: "" },
          { role: "SEAT 2", name: "Slim Mitchell", number: "3", photo: "" },
          { role: "RESERVE 1", name: "Jan Setuyy", number: "24", photo: "" },
          { role: "RESERVE 2", name: "Lexy Fernandez", number: "37", photo: "" },
        ],
      },
    },
    {
      id: "league-gt3",
      tag: "GT3",
      cardTitle: "REVLINE GT3 PROGRAM",
      cover: "",
      detail: emptyDetail("GT3 / TEAM PREVIEW", "REVLINE GT3 PROGRAM"),
    },
    {
      id: "league-hyper",
      tag: "HYPERCAR",
      cardTitle: "AVX HYPERCAR PROJECT",
      cover: "",
      detail: emptyDetail("HYPERCAR / TEAM PREVIEW", "AVX HYPERCAR PROJECT"),
    },
  ],
  drivers: [
    { id: "d1", name: "Jay Marvel", number: "19", photo: "", status: "Active Drivers", bio: "F1 - GT3 - VANILA", socials: emptySocials() },
    { id: "d2", name: "Fajar Prayata", number: "93", photo: "", status: "Active Drivers", bio: "F1", socials: emptySocials() },
    { id: "d3", name: "Slim Mitchell", number: "3", photo: "", status: "Former Drivers", bio: "F1", socials: emptySocials() },
  ],
  hallOfChampions: {
    intro: "A history written in tire smoke, late nights, and relentless precision.",
    stars: 4,
    bannerImage: "",
    seasons: [
      {
        id: "s1",
        tag: "FW1 SEASON 1",
        achievement: "World Constructors Champions",
        desc: "A breakthrough season for the F1 program.",
        podiums: 3,
        stars: 1,
        detail: {
          ...emptyDetail("FW1 SEASON 1", "Revline AVX F1 Team"),
          lineup: [
            { role: "SEAT 1", name: "Jay Marvel", number: "19", photo: "" },
            { role: "SEAT 2", name: "Slim Mitchell", number: "3", photo: "" },
            { role: "RESERVE 1", name: "Jan Setuyy", number: "24", photo: "" },
            { role: "RESERVE 2", name: "Narz Verstappen", number: "33", photo: "" },
          ],
        },
      },
      {
        id: "s2",
        tag: "F1 MRC SEASON 1",
        achievement: "World Constructors Champions",
        desc: "Revline AVX finishes the campaign on top.",
        podiums: 4,
        stars: 1,
        detail: {
          ...emptyDetail("F1 MRC SEASON 1", "Revline AVX F1 Team"),
          lineup: [
            { role: "SEAT 1", name: "Narz Verstappen", number: "33", photo: "" },
            { role: "SEAT 2", name: "Jan Setuyy", number: "24", photo: "" },
            { role: "RESERVE 1", name: "Slim Mitchell", number: "3", photo: "" },
            { role: "RESERVE 2", name: "Jay Marvel", number: "19", photo: "" },
          ],
        },
      },
      {
        id: "s3",
        tag: "FCS SEASON 2",
        achievement: "World Constructors Champions",
        desc: "The next generation delivers under pressure.",
        podiums: 2,
        stars: 1,
        detail: {
          ...emptyDetail("FCS SEASON 2", "Revline AVX F1 Team"),
          lineup: [
            { role: "SEAT 1", name: "Fajar Prayata", number: "93", photo: "" },
            { role: "SEAT 2", name: "Jay Marvel", number: "19", photo: "" },
            { role: "RESERVE 1", name: "Slim Mitchell", number: "3", photo: "" },
            { role: "RESERVE 2", name: "Chibi Boroz", number: "33", photo: "" },
          ],
        },
      },
    ],
    honours: [
      { id: "h1", name: "Narz Verstappen", photo: "", stars: 2, seasonsText: "FW1 SEASON 1 · F1 MRC SEASON 1", stats: "Race:15 - Pole:5 - Wins:10 - Podium:10" },
      { id: "h2", name: "Slim Mitchell", photo: "", stars: 1, seasonsText: "FW1 SEASON 1 · F1 MRC SEASON 1", stats: "Race:15 - Pole:5 - Wins:10 - Podium:10" },
    ],
  },
  satellite: {
    name: "ZEVA FORGE",
    tagline: "SATELLITE TEAM",
    logo: "",
    description:
      "A development program where rising drivers sharpen their craft before earning a seat on the main Revline AVX roster - built on discipline, data, and race-by-race progression.",
    socials: emptySocials(),
  },
  footer: {
    founded: "September 13, 2025",
    founder: "narzgod",
    description: "REVLINE AVX is a collective of racers, builders, and storytellers shaping a sharper future for FR Legends Motorsport.",
    socials: emptySocials(),
    sponsorName: "NRZ GAME STORE",
    sponsorLink: "",
  },
  updatedAt: 0,
});

function normalizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  const migrateSocials = (obj) => {
    const socials = { ...emptySocials(), ...(obj?.socials || {}) };
    if (!obj?.socials?.instagram && obj?.instagram) socials.instagram = obj.instagram;
    if (!obj?.socials?.whatsapp && obj?.whatsapp) socials.whatsapp = obj.whatsapp;
    return socials;
  };
  return {
    ...base,
    ...raw,
    hero: { ...base.hero, ...(raw.hero || {}) },
    heroStats: { ...base.heroStats, ...(raw.heroStats || {}) },
    activeLeagues: Array.isArray(raw.activeLeagues) ? raw.activeLeagues : base.activeLeagues,
    drivers: (Array.isArray(raw.drivers) ? raw.drivers : base.drivers).map((d) => ({ ...d, socials: migrateSocials(d) })),
    hallOfChampions: {
      ...base.hallOfChampions,
      ...(raw.hallOfChampions || {}),
      seasons: Array.isArray(raw.hallOfChampions?.seasons) ? raw.hallOfChampions.seasons : base.hallOfChampions.seasons,
      honours: Array.isArray(raw.hallOfChampions?.honours) ? raw.hallOfChampions.honours : base.hallOfChampions.honours,
    },
    satellite: { ...base.satellite, ...(raw.satellite || {}), socials: migrateSocials(raw.satellite) },
    footer: { ...base.footer, ...(raw.footer || {}), socials: migrateSocials(raw.footer) },
  };
}

/* ---------------------------------------------------------------------- */
/*  REST HELPERS                                                          */
/* ---------------------------------------------------------------------- */

async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchState() {
  const res = await fetchWithTimeout(STATE_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText} - cek Rules di Firebase Console.`);
  const data = await res.json();
  if (data) return normalizeState(data);
  const fresh = defaultState();
  await saveState(fresh);
  return fresh;
}

async function saveState(next) {
  const payload = { ...next, updatedAt: Date.now() };
  const res = await fetchWithTimeout(STATE_URL, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText} - cek Rules di Firebase Console.`);
  return payload;
}

/* ---------------------------------------------------------------------- */
/*  IMAGE UPLOAD (Firebase Storage, plain REST, no SDK)                  */
/* ---------------------------------------------------------------------- */

// Resize + compress in the browser before upload, so photos taken straight
// from a phone camera (often several MB) don't bloat storage or slow down
// the admin panel. Output is always JPEG.
function compressImage(file, maxDim = 1000, quality = 0.82) {
  const isPng = file.type === "image/png" || /\.png$/i.test(file.name || "");
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      img.onerror = () => reject(new Error("File bukan gambar yang valid."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("Gagal mengompres gambar."))),
          isPng ? "image/png" : "image/jpeg",
          isPng ? undefined : quality
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadImage(file) {
  if (!IMGBB_API_KEY || IMGBB_API_KEY === "GANTI_API_KEY_IMGBB") {
    throw new Error("ImgBB API key belum diisi. Isi konstanta IMGBB_API_KEY di bagian atas App.jsx.");
  }
  const isPng = file.type === "image/png" || /\.png$/i.test(file.name || "");
  const blob = await compressImage(file);
  const formData = new FormData();
  formData.append("image", blob, isPng ? "photo.png" : "photo.jpg");
  const res = await fetchWithTimeout(
    `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
    { method: "POST", body: formData },
    30000
  );
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(`Upload gagal: ${json?.error?.message || `HTTP ${res.status}`} - cek API key ImgBB.`);
  }
  return json.data.url;
}

/* ---------------------------------------------------------------------- */
/*  GLOBAL STYLE                                                          */
/* ---------------------------------------------------------------------- */

function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800;900&display=swap');
      .avx-root, .avx-root * { box-sizing: border-box; }
      .avx-root { font-family:'Barlow Condensed','Arial Narrow',sans-serif; background:${INK}; color:#fff; }
      .avx-btn-primary { background:${RED}; color:#fff; border:none; }
      .avx-btn-primary:hover { background:${RED_DARK}; }
      .avx-btn-outline { background:transparent; color:#fff; border:1px solid #444; }
      .avx-btn-outline:hover { border-color:#fff; }
      .avx-input { background:transparent; color:#fff; border:1px solid #444; outline:none; transition:border-color .15s; }
      .avx-input::placeholder { color:#666; }
      .avx-input:focus { border-color:${RED}; }
      .avx-link { color:${MUTED}; background:none; border:none; }
      .avx-link:hover { color:#fff; }
      .avx-card:hover { border-color:#444 !important; }
      .avx-scrollx { display:flex; overflow-x:auto; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; }
      .avx-scrollx::-webkit-scrollbar { display:none; }
      .avx-scrollx > * { scroll-snap-align:start; flex-shrink:0; }
      .avx-driver-card { background:none; border:none; padding:0; text-align:left; }
      .avx-driver-card:hover { opacity:0.85; }
      .avx-header-sticky { position:sticky; top:0; z-index:50; background:rgba(10,10,10,0.75); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); }
      .avx-menu-btn { background:rgba(255,255,255,0.08); }
      .avx-menu-btn:hover { background:rgba(255,255,255,0.16); }
      .avx-menu-item { background:none; }
      .avx-menu-item:hover { background:#161616; }
      .avx-menu-item:last-child { border-bottom:none !important; }
      .avx-footer-link:hover { color:${RED} !important; }
      .avx-social-btn:hover { border-color:#fff; }
      .avx-hall-banner:hover .avx-circle-arrow { background:${RED}; border-color:${RED}; }
      .avx-circle-arrow { transition: background .15s, border-color .15s; }

      /* ---- tactile press feedback on interactive elements ---- */
      .avx-btn-primary, .avx-btn-outline, .avx-driver-card, .avx-card, .avx-menu-btn,
      .avx-carousel-arrow, .avx-social-btn, .avx-view-profile-pill, .avx-footer-link, .avx-link, .avx-hall-banner {
        transition: background .15s, border-color .15s, color .15s, opacity .15s, transform .12s;
      }
      .avx-btn-primary:active, .avx-btn-outline:active, .avx-driver-card:active, .avx-card:active,
      .avx-menu-btn:active, .avx-carousel-arrow:active, .avx-social-btn:active, .avx-hall-banner:active { transform: scale(0.98); }

      /* ---- page + dropdown entrance animation ---- */
      @keyframes avxFadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
      @keyframes avxDropIn { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }
      .avx-root { animation: avxFadeIn .3s ease; }
      .avx-menu-dropdown { animation: avxDropIn .15s ease; }
    `}</style>
  );
}

/* ---------------------------------------------------------------------- */
/*  SMALL PRIMITIVES                                                      */
/* ---------------------------------------------------------------------- */

function Logo({ src, onClick, height = 30 }) {
  const [ok, setOk] = useState(!!src);
  return (
    <button
      onClick={onClick}
      style={{ background: "none", border: "none", padding: 0, cursor: onClick ? "pointer" : "default" }}
      aria-label="Logo"
    >
      {ok && src ? (
        <img src={src} alt="Logo" style={{ height, width: "auto" }} onError={() => setOk(false)} />
      ) : (
        <div
          className="flex items-center justify-center font-black"
          style={{ height, width: height, background: RED, fontSize: height * 0.42, color: "#fff" }}
        >
          A
        </div>
      )}
    </button>
  );
}

function Eyebrow({ children, color = RED }) {
  return (
    <div className="flex items-center gap-3 mb-2">
      <div style={{ width: 24, height: 2, background: color }} />
      <span className="font-semibold uppercase" style={{ fontSize: 12, letterSpacing: "0.25em", color }}>
        {children}
      </span>
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, background: LINE, margin: "24px 0" }} />;
}

function Stars({ count, size = 20 }) {
  return (
    <div className="flex gap-1.5" style={{ color: YELLOW, fontSize: size }}>
      {Array.from({ length: count }).map((_, i) => (
        <span key={i}>★</span>
      ))}
    </div>
  );
}

function Avatar({ src, size = 40, fallback = "?", fill = false }) {
  const [ok, setOk] = useState(!!src);
  const dim = fill ? "100%" : size;
  return ok && src ? (
    <img
      src={src}
      alt=""
      style={{ width: dim, height: dim, objectFit: "cover", background: "#1a1a1a", flexShrink: 0, display: "block" }}
      onError={() => setOk(false)}
    />
  ) : (
    <div
      className="flex items-center justify-center font-bold"
      style={{ width: dim, height: dim, background: "#1a1a1a", color: MUTED_DARK, flexShrink: 0, fontSize: (fill ? 40 : size) * 0.4 }}
    >
      {fallback}
    </div>
  );
}

function SatelliteLogo({ src, alt }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return (
    <img
      src={src}
      alt={alt}
      style={{ height: 56, width: "auto", marginBottom: 0, display: "block" }}
      onError={() => setOk(false)}
    />
  );
}

function BackLink({ children, onClick }) {
  return (
    <button onClick={onClick} className="avx-link flex items-center gap-2 font-semibold uppercase" style={{ fontSize: 13, letterSpacing: "0.1em" }}>
      <ChevronLeft size={16} /> {children}
    </button>
  );
}

function SocialButtons({ socials, variant = "outline" }) {
  const active = SOCIAL_PLATFORMS.filter((p) => socials?.[p.key]);
  if (!active.length) return null;
  if (variant === "row") {
    return (
      <div className="flex flex-wrap gap-3">
        {active.map((p) => (
          <a
            key={p.key}
            href={socials[p.key]}
            target="_blank"
            rel="noreferrer"
            aria-label={p.label}
            className="avx-social-btn flex items-center justify-center"
            style={{ width: 44, height: 44, border: "1px solid #444", color: "#fff" }}
          >
            <p.icon size={18} />
          </a>
        ))}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {active.map((p) => (
        <a
          key={p.key}
          href={socials[p.key]}
          target="_blank"
          rel="noreferrer"
          className="avx-btn-outline avx-social-btn flex items-center justify-center gap-2 py-3 font-bold uppercase text-sm"
        >
          <p.icon size={16} /> {p.label}
        </a>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  DRIVER ROSTER GRID + DRIVER DETAIL PAGE                               */
/* ---------------------------------------------------------------------- */

function DriverGrid({ drivers, onOpen }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {drivers.map((d, i) => (
        <button key={d.id} onClick={() => onOpen(d.id)} className="avx-driver-card">
          <div style={{ position: "relative", aspectRatio: "1/1", background: "#141414", overflow: "hidden" }}>
            <Avatar src={d.photo} fill fallback={d.name?.[0] || "?"} />
            <div
              className="avx-view-profile-pill absolute flex items-center gap-1 font-bold uppercase"
              style={{ right: 6, bottom: 6, fontSize: 8, letterSpacing: "0.04em", color: "#fff", padding: "4px 6px", background: "rgba(0,0,0,0.65)", border: `1px solid ${RED}`, backdropFilter: "blur(4px)" }}
            >
              View Profile <ArrowUpRight size={9} color={RED} />
            </div>
          </div>
          <p className="font-black uppercase text-white mt-3" style={{ fontSize: 20, lineHeight: 1.1 }}>
            {d.name || "Unnamed"}
          </p>
          <p className="mt-1" style={{ fontSize: 13 }}>
            <span style={{ color: RED }}>#{d.number || "—"}</span>{" "}
            <span style={{ color: MUTED }}>· {d.status}</span>
          </p>
        </button>
      ))}
    </div>
  );
}

function DriverDetailPage({ driver, onBack }) {
  if (!driver) return null;
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>Back to drivers</BackLink>

      <div style={{ marginTop: 24, aspectRatio: "4/5", background: "#141414", overflow: "hidden" }}>
        <Avatar src={driver.photo} fill fallback={driver.name?.[0] || "?"} />
      </div>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>Official Revline AVX Driver</Eyebrow>
        <h1 className="font-black uppercase text-white" style={{ fontSize: 44, lineHeight: 1 }}>
          {driver.name}
        </h1>
        <p className="mt-2" style={{ fontSize: 15 }}>
          <span style={{ color: RED, fontWeight: 700 }}>#{driver.number}</span>{" "}
          <span style={{ color: MUTED }}>· {driver.status}</span>
        </p>
        {driver.bio && (
          <p className="uppercase font-semibold mt-2" style={{ color: MUTED, fontSize: 13, letterSpacing: "0.1em" }}>
            {driver.bio}
          </p>
        )}

        <div className="mt-8">
          <SocialButtons socials={driver.socials} />
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  LEAGUE / SEASON DETAIL PAGE (shared by Active League + Hall seasons)  */
/* ---------------------------------------------------------------------- */

function ImageCarousel({ images, aspect = "16/10" }) {
  const list = images?.length ? images : [""];
  const scrollRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const scrollToIndex = (idx) => {
    const el = scrollRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(list.length - 1, idx));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || !el.clientWidth) return;
    setActiveIdx(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div style={{ position: "relative" }}>
      <div ref={scrollRef} onScroll={handleScroll} className="avx-scrollx" style={{ gap: 10 }}>
        {list.map((img, i) => (
          <div key={i} style={{ width: "100%", aspectRatio: aspect, background: "#141414", overflow: "hidden" }}>
            {img ? (
              <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>
                No image
              </div>
            )}
          </div>
        ))}
      </div>

      {list.length > 1 && (
        <>
          <button
            onClick={() => scrollToIndex(activeIdx - 1)}
            disabled={activeIdx === 0}
            className="avx-carousel-arrow flex items-center justify-center absolute"
            style={{ left: 10, top: "50%", transform: "translateY(-50%)", width: 34, height: 34, background: "rgba(0,0,0,0.55)", border: "1px solid #444", color: "#fff", opacity: activeIdx === 0 ? 0.35 : 1 }}
            aria-label="Foto sebelumnya"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => scrollToIndex(activeIdx + 1)}
            disabled={activeIdx === list.length - 1}
            className="avx-carousel-arrow flex items-center justify-center absolute"
            style={{ right: 10, top: "50%", transform: "translateY(-50%)", width: 34, height: 34, background: "rgba(0,0,0,0.55)", border: "1px solid #444", color: "#fff", opacity: activeIdx === list.length - 1 ? 0.35 : 1 }}
            aria-label="Foto berikutnya"
          >
            <ChevronRight size={18} />
          </button>
          <div className="flex items-center justify-center gap-1.5 absolute" style={{ bottom: 8, left: 0, right: 0 }}>
            {list.map((_, i) => (
              <span
                key={i}
                style={{ width: i === activeIdx ? 14 : 6, height: 6, background: i === activeIdx ? RED : "rgba(255,255,255,0.5)", transition: "width .2s" }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function LineupList({ lineup, label }) {
  return (
    <>
      <p className="uppercase font-bold" style={{ color: RED, fontSize: 12, letterSpacing: "0.15em" }}>
        {label}
      </p>
      <div className="flex flex-col mt-4">
        {lineup.map((entry, i) => (
          <div key={i} className="flex items-center gap-4 py-3" style={{ borderBottom: `1px solid ${LINE}` }}>
            <span className="font-semibold" style={{ color: MUTED_DARK, fontSize: 13, width: 20 }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <Avatar src={entry.photo} size={40} fallback={entry.name?.[0] || "?"} />
            <div className="flex-1">
              <p className="font-black uppercase text-white" style={{ fontSize: 18, lineHeight: 1.1 }}>
                {entry.name || "—"} {entry.number && <span style={{ color: RED }}>#{entry.number}</span>}
              </p>
            </div>
            <span className="uppercase font-semibold" style={{ color: MUTED, fontSize: 11, letterSpacing: "0.1em" }}>
              {entry.role}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function DetailPage({ detail, backLabel, onBack, drivers, onOpenDriver }) {
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{backLabel}</BackLink>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>{detail.eyebrow}</Eyebrow>
        <h1 className="font-black uppercase text-white" style={{ fontSize: 34, lineHeight: 1.05 }}>
          {detail.title}
        </h1>
      </div>

      <div style={{ marginTop: 20 }}>
        <ImageCarousel images={detail.images} />
      </div>

      <Divider />

      <div className="mb-6">
        <LineupList lineup={detail.lineup} label={`Active Lineup · ${detail.carCode || detail.title}`} />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  HALL OF CHAMPIONS PAGE                                                */
/* ---------------------------------------------------------------------- */

function HallOfChampionsPage({ data, onBack }) {
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>Back to home</BackLink>

      <div style={{ marginTop: 28 }}>
        <Eyebrow>Hall of Records</Eyebrow>
        <div className="flex items-center gap-3">
          <Trophy size={34} color={YELLOW} />
          <h1 className="font-black uppercase text-white" style={{ fontSize: 34, lineHeight: 1 }}>
            Hall of Champions
          </h1>
        </div>
      </div>

      <p className="mt-5" style={{ color: "#d4d4d4", fontSize: 15, lineHeight: 1.6 }}>
        {data.intro}
      </p>

      <Divider />

      <h2 className="font-black uppercase text-white" style={{ fontSize: 26, lineHeight: 1.05 }}>
        World Constructors
        <br />
        Champions
      </h2>
      <div className="mt-2">
        <Stars count={data.stars} size={22} />
      </div>

      <div className="flex flex-col mt-4">
        {data.seasons.map((s, i) => (
          <div
            key={s.id}
            className="py-5"
            style={i === 0 ? {} : { borderTop: `1px solid ${LINE}` }}
          >
            <div className="flex items-center gap-2">
              <span className="font-semibold" style={{ color: RED, fontSize: 12 }}>
                {s.tag}
              </span>
              <Stars count={s.stars || 0} size={13} />
            </div>
            <p className="font-black uppercase text-white mt-1" style={{ fontSize: 22 }}>
              {s.detail?.title || "Revline AVX"}
            </p>
            <p className="mt-1" style={{ color: MUTED, fontSize: 14 }}>
              {s.desc}
            </p>
            <p className="uppercase font-bold mt-2" style={{ fontSize: 12, color: "#d4d4d4" }}>
              {s.achievement}
            </p>
            <p className="mt-1" style={{ color: YELLOW, fontSize: 13 }}>
              {s.podiums} Podiums
            </p>

            <div className="mt-4">
              <ImageCarousel images={s.detail?.images} />
            </div>

            <div className="mt-4">
              <LineupList
                lineup={s.detail?.lineup || []}
                label={`Line Up History · ${s.detail?.carCode || s.detail?.title || "Revline AVX"}`}
              />
            </div>
          </div>
        ))}
      </div>

      <Divider />

      <Eyebrow>Individual Honours</Eyebrow>
      <h2 className="font-black uppercase text-white mb-8" style={{ fontSize: 30, lineHeight: 1.05 }}>
        World Drivers
        <br />
        Champions
      </h2>

      <div className="flex flex-col gap-6">
        {data.honours.map((h) => (
          <div key={h.id} className="flex gap-4">
            <div style={{ width: 90, height: 90, flexShrink: 0, background: "#141414" }}>
              <Avatar src={h.photo} fill fallback={h.name?.[0] || "?"} />
            </div>
            <div>
              <p className="font-black uppercase text-white" style={{ fontSize: 22, lineHeight: 1.1 }}>
                {h.name}
              </p>
              <div className="mt-1">
                <Stars count={h.stars} size={16} />
              </div>
              <p className="mt-2" style={{ color: MUTED, fontSize: 13 }}>
                {h.seasonsText}
              </p>
              <p className="mt-1" style={{ color: "#d4d4d4", fontSize: 13 }}>
                {h.stats}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  LANDING PAGE                                                          */
/* ---------------------------------------------------------------------- */

function LandingPage({ state, onLogoTap, onHall, onOpenLeague, onOpenDriver, onOpenDriversPage, onOpenLeaguesPage }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const titleWords = (state.hero.title || "").trim().split(/\s+/);
  const titleFirst = titleWords[0] || "REVLINE";
  const titleRest = titleWords.slice(1).join(" ");

  const menuItems = [
    { label: "Home", action: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    { label: "Active League", action: () => document.getElementById("sec-league")?.scrollIntoView({ behavior: "smooth", block: "start" }) },
    { label: "Official Drivers", action: () => document.getElementById("sec-drivers")?.scrollIntoView({ behavior: "smooth", block: "start" }) },
    { label: "Hall of Champions", action: onHall },
    { label: "Satellite Team", action: () => document.getElementById("sec-satellite")?.scrollIntoView({ behavior: "smooth", block: "start" }) },
    { label: "The Team", action: () => document.getElementById("sec-team")?.scrollIntoView({ behavior: "smooth", block: "start" }) },
  ];

  return (
    <div className="avx-root min-h-screen">
      <div className="avx-header-sticky flex items-center justify-between px-6 py-3.5" style={{ borderBottom: `1px solid ${LINE}` }}>
        <div className="flex items-center gap-3">
          <Logo src={state.hero.logo} onClick={onLogoTap} height={46} />
          <div className="font-black uppercase text-white" style={{ fontSize: 15, lineHeight: 1.08, letterSpacing: "0.01em" }}>
            {titleFirst}
            {titleRest && (
              <>
                <br />
                {titleRest}
              </>
            )}
          </div>
        </div>

        <div style={{ position: "relative" }}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="avx-menu-btn flex items-center gap-2 font-bold uppercase text-xs"
            style={{ padding: "9px 16px", borderRadius: 999, border: "1px solid #333", color: "#fff" }}
          >
            <Menu size={15} /> Menu
          </button>

          {menuOpen && (
            <>
              <div onClick={() => setMenuOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 40 }} />
              <div
                className="avx-menu-dropdown"
                style={{ position: "absolute", right: 0, top: "calc(100% + 10px)", zIndex: 50, minWidth: 210, background: "#0d0d0d", border: `1px solid ${LINE}`, boxShadow: "0 12px 32px rgba(0,0,0,0.55)" }}
              >
                {menuItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      setMenuOpen(false);
                      item.action();
                    }}
                    className="avx-menu-item w-full text-left font-semibold uppercase"
                    style={{ display: "block", padding: "13px 16px", fontSize: 12, letterSpacing: "0.08em", color: "#e4e4e4", borderBottom: `1px solid ${LINE}` }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="px-6 pt-10">
        <Eyebrow>{state.hero.eyebrow}</Eyebrow>
        <h1 className="font-black uppercase text-white" style={{ fontSize: 48, lineHeight: 0.95 }}>
          {state.hero.title}
        </h1>
        <p className="mt-5" style={{ color: "#c4c4c4", fontSize: 16, lineHeight: 1.6 }}>
          {state.hero.tagline}
        </p>
        <button
          onClick={onHall}
          className="avx-hall-banner block w-full text-left"
          style={{ position: "relative", aspectRatio: "4/5", marginTop: 28, overflow: "hidden", background: "#141414", border: "none", padding: 0 }}
        >
          {state.hallOfChampions.bannerImage ? (
            <img src={state.hallOfChampions.bannerImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
          )}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, rgba(0,0,0,0) 32%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.94) 100%)",
            }}
          />
          <div style={{ position: "absolute", left: 20, top: 20 }}>
            <Eyebrow>Hall of Records</Eyebrow>
          </div>
          <div style={{ position: "absolute", left: 20, right: 78, bottom: 24 }}>
            <h2 className="font-black uppercase text-white" style={{ fontSize: 32, lineHeight: 1 }}>
              Hall of
              <br />
              Champions
            </h2>
          </div>
          <div
            className="avx-circle-arrow flex items-center justify-center"
            style={{ position: "absolute", right: 20, bottom: 20, width: 46, height: 46, borderRadius: "50%", border: "1.5px solid #fff" }}
          >
            <ArrowUpRight size={20} color="#fff" />
          </div>
        </button>
      </div>

      <div className="px-6 mt-10">
        <Divider />
        <div className="flex justify-between">
          <div>
            <p className="font-black" style={{ color: RED, fontSize: 28, lineHeight: 1 }}>{String(state.heroStats.stars).padStart(2, "0")}</p>
            <p className="uppercase font-semibold mt-1" style={{ fontSize: 11, color: MUTED, letterSpacing: "0.05em" }}>Championship Title</p>
          </div>
          <div>
            <p className="font-black" style={{ color: RED, fontSize: 28, lineHeight: 1 }}>{String(state.heroStats.drivers).padStart(2, "0")}</p>
            <p className="uppercase font-semibold mt-1" style={{ fontSize: 11, color: MUTED, letterSpacing: "0.05em" }}>Official Drivers</p>
          </div>
          <div>
            <p className="font-black" style={{ color: RED, fontSize: 28, lineHeight: 1 }}>{String(state.heroStats.history).padStart(2, "0")}</p>
            <p className="uppercase font-semibold mt-1" style={{ fontSize: 11, color: MUTED, letterSpacing: "0.05em" }}>League History</p>
          </div>
        </div>
      </div>

      <div className="px-6 mt-12" id="sec-league" style={{ scrollMarginTop: 90 }}>
        <Eyebrow>Current Race</Eyebrow>
        <h2 className="font-black uppercase text-white mb-5" style={{ fontSize: 30 }}>Active League</h2>

        <div className="avx-scrollx" style={{ gap: 14, marginBottom: 16 }}>
          {state.activeLeagues.map((lg) => (
            <button
              key={lg.id}
              onClick={() => onOpenLeague(lg.id)}
              className="avx-card text-left"
              style={{ background: "none", border: "none", width: "82%" }}
            >
              <div style={{ aspectRatio: "16/11", background: "#141414", overflow: "hidden" }}>
                {lg.cover ? (
                  <img src={lg.cover} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
                )}
              </div>
              <div className="flex items-center justify-between py-4" style={{ borderBottom: `1px solid ${LINE}` }}>
                <div>
                  <p className="font-semibold" style={{ color: RED, fontSize: 12, letterSpacing: "0.1em" }}>{lg.tag}</p>
                  <p className="font-black uppercase text-white mt-1" style={{ fontSize: 22 }}>{lg.cardTitle}</p>
                </div>
                <ChevronRight size={22} color={MUTED} />
              </div>
            </button>
          ))}
        </div>

        <button onClick={onOpenLeaguesPage} className="avx-btn-outline flex items-center justify-center gap-2 py-3.5 font-bold uppercase text-sm w-full">
          View More <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="px-6 mt-12" id="sec-drivers" style={{ scrollMarginTop: 90 }}>
        <Eyebrow>The Family</Eyebrow>
        <h2 className="font-black uppercase text-white mb-5" style={{ fontSize: 30 }}>Official Drivers</h2>

        <div className="avx-scrollx" style={{ gap: 14, marginBottom: 16 }}>
          {state.drivers.map((d) => (
            <button key={d.id} onClick={() => onOpenDriver(d.id)} className="avx-driver-card" style={{ width: "46%" }}>
              <div style={{ position: "relative", aspectRatio: "1/1", background: "#141414", overflow: "hidden" }}>
                <Avatar src={d.photo} fill fallback={d.name?.[0] || "?"} />
                <div
                  className="avx-view-profile-pill absolute flex items-center gap-1 font-bold uppercase"
                  style={{ right: 6, bottom: 6, fontSize: 8, letterSpacing: "0.04em", color: "#fff", padding: "4px 6px", background: "rgba(0,0,0,0.65)", border: `1px solid ${RED}`, backdropFilter: "blur(4px)" }}
                >
                  View Profile <ArrowUpRight size={9} color={RED} />
                </div>
              </div>
              <p className="font-black uppercase text-white mt-3" style={{ fontSize: 18, lineHeight: 1.1 }}>{d.name || "Unnamed"}</p>
              <p className="mt-1" style={{ fontSize: 12 }}>
                <span style={{ color: RED }}>#{d.number || "—"}</span> <span style={{ color: MUTED }}>· {d.status}</span>
              </p>
            </button>
          ))}
        </div>

        <button onClick={onOpenDriversPage} className="avx-btn-outline flex items-center justify-center gap-2 py-3.5 font-bold uppercase text-sm w-full">
          Explore More <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="px-6 mt-14" id="sec-satellite" style={{ scrollMarginTop: 90 }}>
        <Divider />
        {state.satellite.name && (
          <>
            <p className="uppercase font-bold" style={{ color: "#4f8cff", fontSize: 12, letterSpacing: "0.15em" }}>{state.satellite.tagline}</p>
            {state.satellite.logo && (
              <div className="mt-3">
                <SatelliteLogo src={state.satellite.logo} alt={state.satellite.name} />
              </div>
            )}
            <h2 className="font-black uppercase text-white" style={{ fontSize: 32, marginTop: 2 }}>{state.satellite.name}</h2>
            <p className="mt-4" style={{ color: "#c4c4c4", fontSize: 14, lineHeight: 1.6 }}>{state.satellite.description}</p>
            <div className="mt-5">
              <SocialButtons socials={state.satellite.socials} variant="row" />
            </div>
          </>
        )}
      </div>

      <div className="px-6 mt-14 pb-10" id="sec-team" style={{ scrollMarginTop: 90 }}>
        <Divider />
        <Eyebrow>The Team</Eyebrow>
        <h2 className="font-black uppercase text-white" style={{ fontSize: 34, lineHeight: 1 }}>
          More Than<br /><span style={{ color: RED }}>A Team.</span>
        </h2>
        <p className="mt-5" style={{ color: "#c4c4c4", fontSize: 14, lineHeight: 1.6 }}>
          Founded {state.footer.founded} by {state.footer.founder}. {state.footer.description}
        </p>

        <div className="flex flex-col mt-8">
          {SOCIAL_PLATFORMS.map(
            (p) =>
              state.footer.socials?.[p.key] && (
                <a
                  key={p.key}
                  href={state.footer.socials[p.key]}
                  target="_blank"
                  rel="noreferrer"
                  className="avx-footer-link flex items-center justify-between py-4"
                  style={{ borderTop: `1px solid ${LINE}`, color: "#fff" }}
                >
                  <span className="flex items-center gap-2">
                    <p.icon size={15} /> {p.label}
                  </span>
                  <ArrowUpRight size={16} color={RED} />
                </a>
              )
          )}
          {state.footer.sponsorLink && (
            <a href={state.footer.sponsorLink} target="_blank" rel="noreferrer" className="avx-footer-link flex items-center justify-between py-4" style={{ borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, color: "#fff" }}>
              Sponsor · {state.footer.sponsorName} <ArrowUpRight size={16} color={RED} />
            </a>
          )}
        </div>

        <p className="mt-8" style={{ color: MUTED_DARK, fontSize: 12 }}>
          © {new Date().getFullYear()} Revline AVX
          <br />
          FR Legends Motorsport
        </p>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  THE FAMILY — full Official Drivers page                              */
/* ---------------------------------------------------------------------- */

function DriversPage({ drivers, onBack, onOpenDriver }) {
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>Back to home</BackLink>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>The Family</Eyebrow>
        <h1 className="font-black uppercase text-white mb-6" style={{ fontSize: 38, lineHeight: 1 }}>
          Official Drivers
        </h1>
      </div>

      <DriverGrid drivers={drivers} onOpen={onOpenDriver} />
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  ACTIVE LEAGUE — full leagues page                                    */
/* ---------------------------------------------------------------------- */

function LeaguesPage({ leagues, onBack, onOpenLeague }) {
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>Back to home</BackLink>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>Current Race</Eyebrow>
        <h1 className="font-black uppercase text-white mb-6" style={{ fontSize: 38, lineHeight: 1 }}>
          Active League
        </h1>
      </div>

      <div className="flex flex-col gap-5">
        {leagues.map((lg) => (
          <button key={lg.id} onClick={() => onOpenLeague(lg.id)} className="avx-card text-left" style={{ background: "none", border: "none" }}>
            <div style={{ aspectRatio: "16/11", background: "#141414", overflow: "hidden" }}>
              {lg.cover ? (
                <img src={lg.cover} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
              )}
            </div>
            <div className="flex items-center justify-between py-4" style={{ borderBottom: `1px solid ${LINE}` }}>
              <div>
                <p className="font-semibold" style={{ color: RED, fontSize: 12, letterSpacing: "0.1em" }}>{lg.tag}</p>
                <p className="font-black uppercase text-white mt-1" style={{ fontSize: 22 }}>{lg.cardTitle}</p>
              </div>
              <ChevronRight size={22} color={MUTED} />
            </div>
          </button>
        ))}
        {!leagues.length && <p style={{ color: MUTED, fontSize: 14 }}>Belum ada league aktif.</p>}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  ADMIN LOGIN                                                           */
/* ---------------------------------------------------------------------- */

function AdminLoginModal({ onClose, onSuccess }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    if (code === ADMIN_PASSCODE) onSuccess();
    else setError("Invalid passcode.");
  };
  return (
    <div className="fixed inset-0 flex items-center justify-center px-6" style={{ background: "rgba(0,0,0,0.85)", zIndex: 60 }}>
      <div className="w-full max-w-sm p-6" style={{ background: PANEL, border: `1px solid ${LINE}` }}>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2" style={{ color: RED }}>
            <Lock size={16} />
            <span className="font-bold uppercase" style={{ fontSize: 12, letterSpacing: "0.2em" }}>Admin Access</span>
          </div>
          <button onClick={onClose} className="avx-link"><X size={20} /></button>
        </div>
        <input
          type="password"
          value={code}
          onChange={(e) => { setCode(e.target.value); setError(""); }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="PASSCODE"
          className="avx-input w-full px-4 py-3 font-bold uppercase text-sm mb-3"
        />
        {error && <p style={{ color: RED, fontSize: 12 }} className="mb-3">{error}</p>}
        <button onClick={submit} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm">Enter</button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  ADMIN - REUSABLE FIELDS                                               */
/* ---------------------------------------------------------------------- */

function Field({ label, children }) {
  return (
    <div className="mb-4">
      <p className="uppercase font-semibold mb-1.5" style={{ fontSize: 11, letterSpacing: "0.15em", color: MUTED }}>{label}</p>
      {children}
    </div>
  );
}

function TextInput(props) {
  return <input {...props} className="avx-input w-full px-3 py-2.5 text-sm" />;
}

function TextArea(props) {
  return <textarea {...props} rows={props.rows || 3} className="avx-input w-full px-3 py-2.5 text-sm" />;
}

// Editor sosial media generik: dipakai berulang untuk driver, satellite team,
// dan footer/team. Field yang dikosongkan akan otomatis hilang dari tombol
// di halaman publik.
function SocialLinksEditor({ value, onChange }) {
  const socials = { ...emptySocials(), ...(value || {}) };
  return (
    <Field label="Sosial Media (kosongkan yang tidak dipakai)">
      <div className="flex flex-col gap-2">
        {SOCIAL_PLATFORMS.map((p) => (
          <div key={p.key} className="flex items-center gap-2">
            <div className="flex items-center justify-center" style={{ width: 34, height: 34, flexShrink: 0, border: "1px solid #333", color: MUTED }}>
              <p.icon size={15} />
            </div>
            <input
              value={socials[p.key] || ""}
              onChange={(e) => onChange({ ...socials, [p.key]: e.target.value })}
              placeholder={`${p.label} URL`}
              className="avx-input w-full px-3 py-2 text-sm"
            />
          </div>
        ))}
      </div>
    </Field>
  );
}

// Single-photo uploader: shows current preview, an "Upload/Ganti Foto"
// button (compresses + sends to Firebase Storage), and a remove button.
function ImageUploadField({ value, onChange, aspect = "1/1" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div
        style={{ aspectRatio: aspect, width: "100%", maxWidth: 160, background: "#141414", overflow: "hidden", marginBottom: 8, position: "relative" }}
      >
        {value ? (
          <img src={value} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 11 }}>No Image</div>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.7)" }}>
            <span className="uppercase font-bold" style={{ fontSize: 10, color: "#fff", letterSpacing: "0.1em" }}>Uploading…</span>
          </div>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="avx-btn-outline flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase"
        >
          <Upload size={12} /> {value ? "Ganti Foto" : "Upload Foto"}
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")} className="avx-link flex items-center gap-1 px-2 text-xs font-bold uppercase">
            <X size={12} /> Hapus
          </button>
        )}
      </div>
      {error && <p style={{ color: RED, fontSize: 11 }} className="mt-1">{error}</p>}
    </div>
  );
}

// Multi-photo uploader for image carousels (e.g. car preview photos).
function ImageListEditor({ images, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const url = await uploadImage(file);
      onChange([...(images || []), url]);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = (i) => onChange(images.filter((_, idx) => idx !== i));

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {(images || []).map((img, i) => (
          <div key={i} style={{ position: "relative", width: 72, height: 72, background: "#141414" }}>
            <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <button
              type="button"
              onClick={() => remove(i)}
              style={{ position: "absolute", top: 2, right: 2, background: "rgba(0,0,0,0.7)", border: "none", padding: 2, lineHeight: 0 }}
            >
              <X size={12} color="#fff" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="avx-btn-outline flex flex-col items-center justify-center gap-1"
          style={{ width: 72, height: 72, fontSize: 10 }}
        >
          <Upload size={16} />
          {busy ? "…" : "Add"}
        </button>
      </div>
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
      {error && <p style={{ color: RED, fontSize: 11 }}>{error}</p>}
    </div>
  );
}

function ModalShell({ title, onClose, onDelete, children }) {
  return (
    <div className="fixed inset-0 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0" style={{ background: "rgba(0,0,0,0.85)", zIndex: 60 }}>
      <div className="w-full max-w-md" style={{ background: PANEL, border: `1px solid ${LINE}`, maxHeight: "85vh", display: "flex", flexDirection: "column" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: `1px solid ${LINE}` }}>
          <p className="text-white font-black uppercase text-sm">{title}</p>
          <button onClick={onClose} className="avx-link"><X size={20} /></button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
        {onDelete && (
          <div className="p-5 pt-0">
            <button onClick={onDelete} className="flex items-center justify-center gap-2 w-full py-3 font-bold uppercase text-sm" style={{ border: `1px solid ${RED}`, color: RED, background: "none" }}>
              <Trash2 size={15} /> Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailEditorFields({ detail, onChange }) {
  const set = (patch) => onChange({ ...detail, ...patch });
  const setLineup = (i, patch) => {
    const next = detail.lineup.map((l, idx) => (idx === i ? { ...l, ...patch } : l));
    set({ lineup: next });
  };
  return (
    <>
      <Field label="Eyebrow tag"><TextInput value={detail.eyebrow} onChange={(e) => set({ eyebrow: e.target.value })} /></Field>
      <Field label="Title (judul besar di atas)"><TextInput value={detail.title} onChange={(e) => set({ title: e.target.value })} /></Field>
      <Field label="Kode mobil / label lineup (yang muncul di sebelah &quot;Active Lineup ·&quot;)">
        <TextInput placeholder="Contoh: NRZGT Z06" value={detail.carCode || ""} onChange={(e) => set({ carCode: e.target.value })} />
      </Field>
      <Field label="Foto mobil (carousel)">
        <ImageListEditor images={detail.images} onChange={(imgs) => set({ images: imgs })} />
      </Field>
      <p className="uppercase font-bold mt-4 mb-2" style={{ fontSize: 12, color: RED }}>Active Lineup</p>
      {detail.lineup.map((l, i) => (
        <div key={i} className="mb-3 p-3" style={{ border: `1px solid ${LINE}` }}>
          <p className="uppercase font-semibold mb-2" style={{ fontSize: 11, color: MUTED }}>{l.role}</p>
          <ImageUploadField value={l.photo} onChange={(url) => setLineup(i, { photo: url })} />
          <div className="h-2" />
          <TextInput placeholder="Nama driver" value={l.name} onChange={(e) => setLineup(i, { name: e.target.value })} />
          <div className="h-2" />
          <TextInput placeholder="Nomor" value={l.number} onChange={(e) => setLineup(i, { number: e.target.value })} />
        </div>
      ))}
    </>
  );
}

/* ---------------------------------------------------------------------- */
/*  ADMIN PANEL                                                           */
/* ---------------------------------------------------------------------- */

function AdminSection({ title, onAdd, children }) {
  return (
    <div className="mb-8 p-4" style={{ border: `1px solid ${LINE}` }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-black uppercase text-white text-lg">{title}</h3>
        {onAdd && (
          <button onClick={onAdd} className="avx-btn-primary flex items-center gap-1.5 text-xs font-bold uppercase px-3 py-2">
            <Plus size={14} /> Add
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function AdminRow({ title, subtitle, onEdit }) {
  return (
    <button onClick={onEdit} className="flex items-center justify-between w-full py-3" style={{ borderTop: `1px solid ${LINE}`, background: "none", border: "none", borderTopWidth: 1, borderTopColor: LINE, borderTopStyle: "solid" }}>
      <div className="text-left">
        <p className="font-bold text-white text-sm">{title}</p>
        {subtitle && <p style={{ color: MUTED, fontSize: 12 }}>{subtitle}</p>}
      </div>
      <Pencil size={15} color={MUTED} />
    </button>
  );
}

function AdminPanel({ state, mutate, onExit }) {
  const [editing, setEditing] = useState(null); // {type, id|null}

  const update = (patch) => mutate(patch);

  // ---- Leagues ----
  const saveLeague = (item) => {
    const list = state.activeLeagues;
    const exists = list.some((l) => l.id === item.id);
    update({ activeLeagues: exists ? list.map((l) => (l.id === item.id ? item : l)) : [...list, item] });
    setEditing(null);
  };
  const deleteLeague = (id) => { update({ activeLeagues: state.activeLeagues.filter((l) => l.id !== id) }); setEditing(null); };

  // ---- Drivers ----
  const saveDriver = (item) => {
    const list = state.drivers;
    const exists = list.some((d) => d.id === item.id);
    update({ drivers: exists ? list.map((d) => (d.id === item.id ? item : d)) : [...list, item] });
    setEditing(null);
  };
  const deleteDriver = (id) => { update({ drivers: state.drivers.filter((d) => d.id !== id) }); setEditing(null); };

  // ---- Seasons ----
  const saveSeason = (item) => {
    const list = state.hallOfChampions.seasons;
    const exists = list.some((s) => s.id === item.id);
    update({ hallOfChampions: { ...state.hallOfChampions, seasons: exists ? list.map((s) => (s.id === item.id ? item : s)) : [...list, item] } });
    setEditing(null);
  };
  const deleteSeason = (id) => { update({ hallOfChampions: { ...state.hallOfChampions, seasons: state.hallOfChampions.seasons.filter((s) => s.id !== id) } }); setEditing(null); };

  // ---- Honours ----
  const saveHonour = (item) => {
    const list = state.hallOfChampions.honours;
    const exists = list.some((h) => h.id === item.id);
    update({ hallOfChampions: { ...state.hallOfChampions, honours: exists ? list.map((h) => (h.id === item.id ? item : h)) : [...list, item] } });
    setEditing(null);
  };
  const deleteHonour = (id) => { update({ hallOfChampions: { ...state.hallOfChampions, honours: state.hallOfChampions.honours.filter((h) => h.id !== id) } }); setEditing(null); };

  return (
    <div className="avx-root min-h-screen px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-black uppercase text-white text-xl">Admin Panel</h1>
        <button onClick={onExit} className="avx-btn-outline px-3 py-2 text-xs font-bold uppercase">Exit</button>
      </div>

      {/* Hero + Stats */}
      <AdminSection title="Hero & Stats">
        <Field label="Logo utama (header)">
          <ImageUploadField value={state.hero.logo} onChange={(url) => update({ hero: { ...state.hero, logo: url } })} aspect="1/1" />
        </Field>
        <Field label="Eyebrow"><TextInput value={state.hero.eyebrow} onChange={(e) => update({ hero: { ...state.hero, eyebrow: e.target.value } })} /></Field>
        <Field label="Title"><TextInput value={state.hero.title} onChange={(e) => update({ hero: { ...state.hero, title: e.target.value } })} /></Field>
        <Field label="Tagline"><TextArea value={state.hero.tagline} onChange={(e) => update({ hero: { ...state.hero, tagline: e.target.value } })} /></Field>
        <div className="grid grid-cols-3 gap-2">
          <Field label="Stars"><TextInput type="number" value={state.heroStats.stars} onChange={(e) => update({ heroStats: { ...state.heroStats, stars: Number(e.target.value) } })} /></Field>
          <Field label="Drivers"><TextInput type="number" value={state.heroStats.drivers} onChange={(e) => update({ heroStats: { ...state.heroStats, drivers: Number(e.target.value) } })} /></Field>
          <Field label="History"><TextInput type="number" value={state.heroStats.history} onChange={(e) => update({ heroStats: { ...state.heroStats, history: Number(e.target.value) } })} /></Field>
        </div>
      </AdminSection>

      {/* Active Leagues */}
      <AdminSection title="Active Leagues" onAdd={() => setEditing({ type: "league", item: { id: genId(), tag: "", cardTitle: "", cover: "", detail: emptyDetail("", "") } })}>
        {state.activeLeagues.map((l) => (
          <AdminRow key={l.id} title={l.cardTitle || "Untitled"} subtitle={l.tag} onEdit={() => setEditing({ type: "league", item: l })} />
        ))}
      </AdminSection>

      {/* Official Drivers */}
      <AdminSection title="Official Drivers" onAdd={() => setEditing({ type: "driver", item: { id: genId(), name: "", number: "", photo: "", status: "Active Drivers", bio: "", socials: emptySocials() } })}>
        {state.drivers.map((d) => (
          <AdminRow key={d.id} title={`${d.name} #${d.number}`} subtitle={d.status} onEdit={() => setEditing({ type: "driver", item: d })} />
        ))}
      </AdminSection>

      {/* Hall of Champions intro */}
      <AdminSection title="Hall of Champions - Intro">
        <Field label="Intro text"><TextArea value={state.hallOfChampions.intro} onChange={(e) => update({ hallOfChampions: { ...state.hallOfChampions, intro: e.target.value } })} /></Field>
        <Field label="Stars"><TextInput type="number" value={state.hallOfChampions.stars} onChange={(e) => update({ hallOfChampions: { ...state.hallOfChampions, stars: Number(e.target.value) } })} /></Field>
        <Field label="Banner image (kartu Hall of Champions di landing page)">
          <ImageUploadField value={state.hallOfChampions.bannerImage} onChange={(url) => update({ hallOfChampions: { ...state.hallOfChampions, bannerImage: url } })} aspect="16/10" />
        </Field>
      </AdminSection>

      {/* Seasons */}
      <AdminSection
        title="League History (Seasons)"
        onAdd={() => setEditing({ type: "season", item: { id: genId(), tag: "", achievement: "World Constructors Champions", desc: "", podiums: 0, stars: 0, detail: emptyDetail("", "") } })}
      >
        {state.hallOfChampions.seasons.map((s) => (
          <AdminRow key={s.id} title={s.detail?.title || "Untitled"} subtitle={s.tag} onEdit={() => setEditing({ type: "season", item: s })} />
        ))}
      </AdminSection>

      {/* Honours */}
      <AdminSection
        title="World Drivers Champions"
        onAdd={() => setEditing({ type: "honour", item: { id: genId(), name: "", photo: "", stars: 1, seasonsText: "", stats: "" } })}
      >
        {state.hallOfChampions.honours.map((h) => (
          <AdminRow key={h.id} title={h.name || "Untitled"} subtitle={`${h.stars} star(s)`} onEdit={() => setEditing({ type: "honour", item: h })} />
        ))}
      </AdminSection>

      {/* Satellite */}
      <AdminSection title="Satellite Team">
        <Field label="Logo Zeva Forge">
          <ImageUploadField value={state.satellite.logo} onChange={(url) => update({ satellite: { ...state.satellite, logo: url } })} aspect="1/1" />
        </Field>
        <Field label="Name"><TextInput value={state.satellite.name} onChange={(e) => update({ satellite: { ...state.satellite, name: e.target.value } })} /></Field>
        <Field label="Tagline"><TextInput value={state.satellite.tagline} onChange={(e) => update({ satellite: { ...state.satellite, tagline: e.target.value } })} /></Field>
        <Field label="Description"><TextArea value={state.satellite.description} onChange={(e) => update({ satellite: { ...state.satellite, description: e.target.value } })} /></Field>
        <SocialLinksEditor value={state.satellite.socials} onChange={(socials) => update({ satellite: { ...state.satellite, socials } })} />
      </AdminSection>

      {/* Footer */}
      <AdminSection title="Footer / About">
        <Field label="Founded date"><TextInput value={state.footer.founded} onChange={(e) => update({ footer: { ...state.footer, founded: e.target.value } })} /></Field>
        <Field label="Founder"><TextInput value={state.footer.founder} onChange={(e) => update({ footer: { ...state.footer, founder: e.target.value } })} /></Field>
        <Field label="Description"><TextArea value={state.footer.description} onChange={(e) => update({ footer: { ...state.footer, description: e.target.value } })} /></Field>
        <SocialLinksEditor value={state.footer.socials} onChange={(socials) => update({ footer: { ...state.footer, socials } })} />
        <Field label="Sponsor name"><TextInput value={state.footer.sponsorName} onChange={(e) => update({ footer: { ...state.footer, sponsorName: e.target.value } })} /></Field>
        <Field label="Sponsor URL"><TextInput value={state.footer.sponsorLink} onChange={(e) => update({ footer: { ...state.footer, sponsorLink: e.target.value } })} /></Field>
      </AdminSection>

      {/* Modals */}
      {editing?.type === "league" && (
        <ModalShell
          title="Edit League"
          onClose={() => setEditing(null)}
          onDelete={state.activeLeagues.some((l) => l.id === editing.item.id) ? () => deleteLeague(editing.item.id) : null}
        >
          <Field label="Tag (F1 / GT3 / HYPERCAR)"><TextInput value={editing.item.tag} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, tag: e.target.value } })} /></Field>
          <Field label="Card title"><TextInput value={editing.item.cardTitle} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, cardTitle: e.target.value } })} /></Field>
          <Field label="Cover image">
            <ImageUploadField value={editing.item.cover} onChange={(url) => setEditing({ ...editing, item: { ...editing.item, cover: url } })} aspect="16/11" />
          </Field>
          <DetailEditorFields detail={editing.item.detail} onChange={(d) => setEditing({ ...editing, item: { ...editing.item, detail: d } })} />
          <button onClick={() => saveLeague(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}

      {editing?.type === "driver" && (
        <ModalShell
          title="Edit Driver"
          onClose={() => setEditing(null)}
          onDelete={state.drivers.some((d) => d.id === editing.item.id) ? () => deleteDriver(editing.item.id) : null}
        >
          <Field label="Name"><TextInput value={editing.item.name} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, name: e.target.value } })} /></Field>
          <Field label="Number"><TextInput value={editing.item.number} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, number: e.target.value } })} /></Field>
          <Field label="Photo">
            <ImageUploadField value={editing.item.photo} onChange={(url) => setEditing({ ...editing, item: { ...editing.item, photo: url } })} aspect="1/1" />
          </Field>
          <Field label="Status">
            <select className="avx-input w-full px-3 py-2.5 text-sm" value={editing.item.status} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, status: e.target.value } })}>
              <option>Active Drivers</option>
              <option>Former Drivers</option>
            </select>
          </Field>
          <Field label="Bio tags"><TextInput value={editing.item.bio} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, bio: e.target.value } })} /></Field>
          <SocialLinksEditor value={editing.item.socials} onChange={(socials) => setEditing({ ...editing, item: { ...editing.item, socials } })} />
          <button onClick={() => saveDriver(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}

      {editing?.type === "season" && (
        <ModalShell
          title="Edit Season"
          onClose={() => setEditing(null)}
          onDelete={state.hallOfChampions.seasons.some((s) => s.id === editing.item.id) ? () => deleteSeason(editing.item.id) : null}
        >
          <Field label="Tag (e.g. FW1 SEASON 1)"><TextInput value={editing.item.tag} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, tag: e.target.value } })} /></Field>
          <Field label="Achievement"><TextInput value={editing.item.achievement} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, achievement: e.target.value } })} /></Field>
          <Field label="Short description"><TextArea value={editing.item.desc} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, desc: e.target.value } })} /></Field>
          <Field label="Podiums"><TextInput type="number" value={editing.item.podiums} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, podiums: Number(e.target.value) } })} /></Field>
          <Field label="Stars (bintang untuk season ini)"><TextInput type="number" min="0" max="5" value={editing.item.stars || 0} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, stars: Number(e.target.value) } })} /></Field>
          <DetailEditorFields detail={editing.item.detail} onChange={(d) => setEditing({ ...editing, item: { ...editing.item, detail: d } })} />
          <button onClick={() => saveSeason(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}

      {editing?.type === "honour" && (
        <ModalShell
          title="Edit Honour"
          onClose={() => setEditing(null)}
          onDelete={state.hallOfChampions.honours.some((h) => h.id === editing.item.id) ? () => deleteHonour(editing.item.id) : null}
        >
          <Field label="Name"><TextInput value={editing.item.name} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, name: e.target.value } })} /></Field>
          <Field label="Photo">
            <ImageUploadField value={editing.item.photo} onChange={(url) => setEditing({ ...editing, item: { ...editing.item, photo: url } })} aspect="1/1" />
          </Field>
          <Field label="Stars"><TextInput type="number" value={editing.item.stars} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, stars: Number(e.target.value) } })} /></Field>
          <Field label="Seasons text"><TextInput value={editing.item.seasonsText} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, seasonsText: e.target.value } })} /></Field>
          <Field label="Career stats"><TextInput value={editing.item.stats} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, stats: e.target.value } })} /></Field>
          <button onClick={() => saveHonour(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  ROOT APP                                                              */
/* ---------------------------------------------------------------------- */

export default function RevlineAVX() {
  const [state, setState] = useState(defaultState());
  const [ready, setReady] = useState(false);
  const [connError, setConnError] = useState(null);
  const [view, setView] = useState("landing"); // landing | hall | detail | driver | drivers | leagues | admin
  const [detailSource, setDetailSource] = useState(null); // {type:'league'|'season', id, backTo}
  const [driverSource, setDriverSource] = useState(null); // {id, backTo}
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;
  const detailSourceRef = useRef(detailSource);
  detailSourceRef.current = detailSource;

  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      try {
        const incoming = await fetchState();
        if (cancelled) return;
        if ((incoming.updatedAt || 0) >= (stateRef.current.updatedAt || 0)) {
          setState(incoming);
          stateRef.current = incoming;
        }
        setConnError(null);
        setReady(true);
      } catch (e) {
        if (!cancelled) setConnError(e.message || String(e));
      }
    };
    poll();
    const interval = setInterval(poll, POLL_MS);
    return () => { cancelled = true; clearInterval(interval); };
  }, []);

  const mutate = useCallback(async (partial) => {
    const merged = { ...stateRef.current, ...partial, updatedAt: Date.now() };
    setState(merged);
    stateRef.current = merged;
    try { await saveState(merged); } catch (e) { setConnError(e.message || String(e)); }
  }, []);

  const findLeague = (id) => state.activeLeagues.find((l) => l.id === id);
  const findSeason = (id) => state.hallOfChampions.seasons.find((s) => s.id === id);
  const findDriver = (id) => state.drivers.find((d) => d.id === id);

  // ---- Shareable URL (hash) routing -------------------------------------
  // Every page has its own #/... address so it can be copied and opened
  // directly. Admin is intentionally left out of this (stays a hidden,
  // passcode-gated feature, not a bookmarkable/shareable URL).
  const hashFor = (v) => {
    if (v === "hall") return "#/hall";
    if (v === "drivers") return "#/drivers";
    if (v === "leagues") return "#/leagues";
    if (v === "detail") {
      const ds = detailSourceRef.current;
      if (ds) return `#/${ds.type === "league" ? "league" : "season"}/${ds.id}`;
    }
    return "#/";
  };
  const goTo = (path) => { try { window.history.pushState(null, "", path); } catch (e) {} };

  const applyHash = useCallback(() => {
    const raw = decodeURIComponent(window.location.hash.replace(/^#\/?/, ""));
    const [seg, id] = raw.split("/").filter(Boolean);
    if (seg === "drivers") { setView("drivers"); return; }
    if (seg === "leagues") { setView("leagues"); return; }
    if (seg === "hall") { setView("hall"); return; }
    if (seg === "driver" && id) { setDriverSource({ id, backTo: "landing" }); setView("driver"); return; }
    if (seg === "league" && id) { setDetailSource({ type: "league", id, backTo: "landing" }); setView("detail"); return; }
    if (seg === "season" && id) { setDetailSource({ type: "season", id, backTo: "hall" }); setView("detail"); return; }
    setView("landing");
  }, []);

  useEffect(() => {
    applyHash();
    window.addEventListener("popstate", applyHash);
    return () => window.removeEventListener("popstate", applyHash);
  }, [applyHash]);

  const openHall = () => { setView("hall"); goTo("#/hall"); };
  const openDriversPage = () => { setView("drivers"); goTo("#/drivers"); };
  const openLeaguesPage = () => { setView("leagues"); goTo("#/leagues"); };
  const openLeagueDetail = (id, backTo = "landing") => { setDetailSource({ type: "league", id, backTo }); setView("detail"); goTo(`#/league/${id}`); };
  const openSeasonDetail = (id) => { setDetailSource({ type: "season", id, backTo: "hall" }); setView("detail"); goTo(`#/season/${id}`); };
  const openDriver = (id, backTo = "landing") => { setDriverSource({ id, backTo }); setView("driver"); goTo(`#/driver/${id}`); };
  const backFromDriver = () => {
    const to = driverSource?.backTo || "landing";
    setView(to);
    goTo(hashFor(to));
  };
  const backFromDetail = () => {
    const to = detailSource?.backTo || (detailSource?.type === "season" ? "hall" : "landing");
    setView(to);
    goTo(hashFor(to));
  };
  const backToLanding = () => { setView("landing"); goTo("#/"); };

  if (connError) {
    return (
      <div className="avx-root min-h-screen flex flex-col items-center justify-center px-6 text-center gap-4">
        <GlobalStyle />
        <span className="font-black uppercase" style={{ fontSize: 16, color: RED }}>Connection Error</span>
        <p style={{ color: "#d4d4d4", fontSize: 13, maxWidth: 420, whiteSpace: "pre-line" }}>{connError}</p>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="avx-root min-h-screen flex items-center justify-center">
        <GlobalStyle />
        <span className="uppercase font-bold" style={{ fontSize: 12, letterSpacing: "0.2em", color: "#525252" }}>Loading…</span>
      </div>
    );
  }

  return (
    <div className="avx-root">
      <GlobalStyle />

      {view === "landing" && (
        <LandingPage
          state={state}
          onLogoTap={() => setShowAdminLogin(true)}
          onHall={openHall}
          onOpenLeague={(id) => openLeagueDetail(id, "landing")}
          onOpenDriver={(id) => openDriver(id, "landing")}
          onOpenDriversPage={openDriversPage}
          onOpenLeaguesPage={openLeaguesPage}
        />
      )}

      {view === "hall" && (
        <HallOfChampionsPage
          data={state.hallOfChampions}
          onBack={backToLanding}
        />
      )}

      {view === "drivers" && (
        <DriversPage drivers={state.drivers} onBack={backToLanding} onOpenDriver={(id) => openDriver(id, "drivers")} />
      )}

      {view === "leagues" && (
        <LeaguesPage leagues={state.activeLeagues} onBack={backToLanding} onOpenLeague={(id) => openLeagueDetail(id, "leagues")} />
      )}

      {view === "detail" && detailSource && (
        (() => {
          const item = detailSource.type === "league" ? findLeague(detailSource.id) : findSeason(detailSource.id);
          if (!item) { backToLanding(); return null; }
          return (
            <DetailPage
              detail={item.detail}
              backLabel={detailSource.type === "league" ? "Back to active league" : "Back to hall of champions"}
              onBack={backFromDetail}
              drivers={state.drivers}
              onOpenDriver={(id) => openDriver(id, "detail")}
            />
          );
        })()
      )}

      {view === "driver" && driverSource && (
        <DriverDetailPage driver={findDriver(driverSource.id)} onBack={backFromDriver} />
      )}

      {view === "admin" && (
        <AdminPanel state={state} mutate={mutate} onExit={() => setView("landing")} />
      )}

      {showAdminLogin && (
        <AdminLoginModal
          onClose={() => setShowAdminLogin(false)}
          onSuccess={() => { setShowAdminLogin(false); setView("admin"); }}
        />
      )}
    </div>
  );
}
