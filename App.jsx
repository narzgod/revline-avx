import React, { useState, useEffect, useCallback, useRef, useContext, createContext } from "react";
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

const INK = "#FFFFFF";
const TEXT = "#111111";
const PANEL = "#FFFFFF";
const RED = "#D50000";
const RED_DARK = "#A50000";
const YELLOW = "#FFC400";
const MUTED = "#6B6B6B";
const MUTED_DARK = "#8C8C8C";
const LINE = "#DEDEDE";

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// Mengubah nomor format lokal Indonesia (08xxx) jadi format internasional
// (628xxx) yang dibutuhkan link wa.me. Nomor yang sudah diawali 62 atau kode
// negara lain dibiarkan apa adanya (hanya karakter non-angka yang dibuang).
const toWhatsAppNumber = (raw) => {
  const digits = (raw || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  return digits;
};

/* ---------------------------------------------------------------------- */
/*  LANGUAGE (Indonesian / English) toggle                               */
/* ---------------------------------------------------------------------- */

const translations = {
  menuHome: { id: "Beranda", en: "Home" },
  menuHall: { id: "Hall of Fame", en: "Hall of Fame" },
  menuLeague: { id: "Liga Aktif", en: "Current League" },
  menuPilot: { id: "The Pilot", en: "The Pilot" },
  menuSatellite: { id: "Tim Satelit", en: "Satellite Team" },
  menuAcademy: { id: "Akademi", en: "Academy" },
  menuVentra: { id: "Ventra La Masia", en: "Ventra La Masia" },
  menuBtn: { id: "Menu", en: "Menu" },
  langSwitch: { id: "English", en: "Bahasa Indonesia" },

  backHome: { id: "Kembali ke beranda", en: "Back to home" },
  backDrivers: { id: "Kembali ke driver", en: "Back to drivers" },
  backDriversChampions: { id: "Kembali ke drivers champions", en: "Back to drivers champions" },
  backConstructors: { id: "Kembali ke constructors champions", en: "Back to constructors champions" },
  backLeague: { id: "Kembali ke liga aktif", en: "Back to current league" },
  backHallOfFame: { id: "Kembali ke hall of fame", en: "Back to hall of fame" },

  leaguesParticipatedTitle: { id: "Liga yang Pernah Diikuti", en: "Leagues Participated" },
  officialDrivers: { id: "Driver Resmi", en: "Official Drivers" },
  activeLeagueTitle: { id: "Liga Aktif", en: "Active League" },
  constructorsChampionsTitle: { id: "Constructors Champions", en: "Constructors Champions" },
  driversChampionsTitle: { id: "Drivers Champions", en: "Drivers Champions" },
  career: { id: "Karier", en: "Career" },
  lineUpHistory: { id: "Riwayat Line Up", en: "Line Up History" },
  activeLineup: { id: "Line Up Aktif", en: "Active Lineup" },
  championGallery: { id: "Galeri Juara", en: "Champion Gallery" },
  leagueHistoryTitle: { id: "Riwayat Liga", en: "League History" },
  theDriverTitle: { id: "The Driver", en: "The Driver" },
  theRookieTitle: { id: "The Rookie", en: "The Rookie" },
  academyActivityTitle: { id: "Aktivitas Akademi", en: "Academy Activity" },
  currentLeagueTitle: { id: "Liga Aktif", en: "Current League" },

  viewMore: { id: "Lihat Semua", en: "View More" },
  exploreMore: { id: "Jelajahi", en: "Explore More" },
  viewProfile: { id: "Lihat Profil", en: "View Profile" },
  lihatStatistik: { id: "Lihat Statistik", en: "View Statistics" },
  sembunyikanStatistik: { id: "Sembunyikan Statistik", en: "Hide Statistics" },
  leaguesWon: { id: "Liga yang Dimenangkan", en: "Leagues Won" },

  statPoints: { id: "Poin", en: "Points" },
  statWins: { id: "Menang", en: "Wins" },
  statPodium: { id: "Podium", en: "Podium" },
  statPole: { id: "Pole", en: "Pole" },
  statTitles: { id: "Gelar", en: "Titles" },
  statRaceWins: { id: "Menang Balapan", en: "Race Wins" },
  statPodiums: { id: "Podium", en: "Podiums" },
  statPoles: { id: "Pole", en: "Poles" },
  statRaces: { id: "Balapan", en: "Races" },

  ventraEyebrow: { id: "Pendaftaran", en: "Register" },
  ventraIntro: {
    id: "Daftarkan dirimu untuk bergabung ke program pengembangan driver Ventra La Masia. Isi data di bawah dengan jujur dan selengkap mungkin.",
    en: "Sign up to join the Ventra La Masia driver development program. Fill in the details below honestly and as completely as possible.",
  },
  ventraName: { id: "Nama Driver", en: "Driver Name" },
  ventraExperience: { id: "Pengalaman Balapan di Liga", en: "League Racing Experience" },
  ventraExperiencePh: { id: "Ceritakan liga/season apa saja yang pernah kamu ikuti", en: "Tell us which leagues/seasons you've raced in" },
  ventraControl: { id: "Jenis Kontrol yang Digunakan", en: "Control Type Used" },
  ventraControlPick: { id: "Pilih salah satu", en: "Choose one" },
  ventraPastTeams: { id: "Pernah Aktif di Tim Apa Saja", en: "Previously Active in Which Teams" },
  ventraPastTeamsPh: { id: "Pisahkan dengan koma kalau lebih dari satu", en: "Separate with commas if more than one" },
  ventraCurrentTeam: { id: "Sekarang Aktif Bersama Tim Apa (dalam kegiatan liga)", en: "Currently Active With Which Team (in league activity)" },
  ventraCurrentTeamPh: { id: "Kosongkan kalau tidak sedang aktif di tim manapun", en: "Leave blank if not currently active with any team" },
  ventraWilling: { id: "Berkenan Meninggalkan Tim yang Sedang Diikuti?", en: "Willing to Leave Your Current Team?" },
  ventraStats: { id: "Data Statistik Karir FRL Grip Race", en: "FRL Grip Race Career Statistics" },
  statRace: { id: "Race", en: "Race" },
  ventraWhatsapp: { id: "Nomor WhatsApp", en: "WhatsApp Number" },
  ventraSubmit: { id: "Kirim Pendaftaran", en: "Submit Application" },
  ventraSuccessTitle: { id: "Terkirim!", en: "Submitted!" },
  ventraSuccessBody: {
    id: "Terima kasih sudah mendaftar ke Ventra La Masia. Kalau statistik dan kriterianya sesuai, owner tim akan menghubungi kamu langsung lewat WhatsApp.",
    en: "Thanks for applying to Ventra La Masia. If your stats and criteria match, the team owner will contact you directly via WhatsApp.",
  },
  ventraBackHome: { id: "Kembali ke Beranda", en: "Back to Home" },
  ventraErrorRequired: {
    id: "Lengkapi dulu Nama, Jenis Kontrol, kesediaan pindah, dan Nomor WhatsApp.",
    en: "Please fill in Name, Control Type, willingness to switch, and WhatsApp Number first.",
  },
  yes: { id: "Ya", en: "Yes" },
  no: { id: "Tidak", en: "No" },
};

const LangContext = createContext({ lang: "en", setLang: () => {}, t: (k) => translations[k]?.en || k });
const useLang = () => useContext(LangContext);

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
const emptyStats = () => ({ titles: 0, wins: 0, podiums: 0, poles: 0, points: 0, races: 0, nationality: "" });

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
    heroImage: "",
    bottomImage: "",
    leaguesParticipated: [],
  },
  heroStats: { stars: 4, drivers: 4, history: 3 },
  activeLeagues: [
    {
      id: "league-f1",
      tag: "F1",
      cardTitle: "AVX21 | Revline AVX F1 Team",
      cover: "",
      stats: { points: 0, wins: 0, podiums: 0, poles: 0 },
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
      stats: { points: 0, wins: 0, podiums: 0, poles: 0 },
      detail: emptyDetail("GT3 / TEAM PREVIEW", "REVLINE GT3 PROGRAM"),
    },
    {
      id: "league-hyper",
      tag: "HYPERCAR",
      cardTitle: "AVX HYPERCAR PROJECT",
      cover: "",
      stats: { points: 0, wins: 0, podiums: 0, poles: 0 },
      detail: emptyDetail("HYPERCAR / TEAM PREVIEW", "AVX HYPERCAR PROJECT"),
    },
  ],
  drivers: [
    { id: "d1", name: "Jay Marvel", number: "19", photo: "", status: "Active Drivers", bio: "F1 - GT3 - VANILA", leaguesJoined: "", socials: emptySocials(), stats: emptyStats() },
    { id: "d2", name: "Fajar Prayata", number: "93", photo: "", status: "Active Drivers", bio: "F1", leaguesJoined: "", socials: emptySocials(), stats: emptyStats() },
    { id: "d3", name: "Slim Mitchell", number: "3", photo: "", status: "Former Drivers", bio: "F1", leaguesJoined: "", socials: emptySocials(), stats: emptyStats() },
  ],
  hallOfChampions: {
    intro: "A history written in tire smoke, late nights, and relentless precision.",
    stars: 4,
    bannerImage: "",
    constructorsCardImage: "",
    driversCardImage: "",
    teamCardImages: { revline: "", zeva: "" },
    championDrivers: [],
    seasons: [
      {
        id: "s1",
        tag: "FW1 SEASON 1",
        achievement: "World Constructors Champions",
        desc: "A breakthrough season for the F1 program.",
        podiums: 3,
        stars: 1,
        team: "revline",
        stats: { points: 0, wins: 0, podiums: 0, poles: 0 },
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
        team: "revline",
        stats: { points: 0, wins: 0, podiums: 0, poles: 0 },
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
        team: "zeva",
        stats: { points: 0, wins: 0, podiums: 0, poles: 0 },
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
    bannerImage: "",
    description:
      "A development program where rising drivers sharpen their craft before earning a seat on the main Revline AVX roster - built on discipline, data, and race-by-race progression.",
    socials: emptySocials(),
    drivers: [],
    activeLeagues: [],
  },
  academy: {
    name: "REVLINE ACADEMY",
    tagline: "ACADEMY",
    logo: "",
    bannerImage: "",
    description: "A grassroots program for the next generation of Revline AVX talent - where rookies build race craft from the ground up.",
    socials: emptySocials(),
    rookies: [],
    activities: [],
  },
  footer: {
    founded: "September 13, 2025",
    founder: "narzgod",
    description: "REVLINE AVX is a collective of racers, builders, and storytellers shaping a sharper future for FR Legends Motorsport.",
    socials: emptySocials(),
    sponsorName: "NRZ GAME STORE",
    sponsorLink: "",
  },
  ventraApplications: [],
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
    hero: {
      ...base.hero,
      ...(raw.hero || {}),
      leaguesParticipated: Array.isArray(raw.hero?.leaguesParticipated) ? raw.hero.leaguesParticipated : base.hero.leaguesParticipated,
    },
    heroStats: { ...base.heroStats, ...(raw.heroStats || {}) },
    activeLeagues: (Array.isArray(raw.activeLeagues) ? raw.activeLeagues : base.activeLeagues).map((l) => ({
      ...l,
      stats: { points: 0, wins: 0, podiums: 0, poles: 0, ...(l.stats || {}) },
    })),
    drivers: (Array.isArray(raw.drivers) ? raw.drivers : base.drivers).map((d) => ({
      ...d,
      socials: migrateSocials(d),
      stats: { ...emptyStats(), ...(d.stats || {}) },
    })),
    hallOfChampions: {
      ...base.hallOfChampions,
      ...(raw.hallOfChampions || {}),
      teamCardImages: { revline: "", zeva: "", ...(raw.hallOfChampions?.teamCardImages || {}) },
      seasons: (Array.isArray(raw.hallOfChampions?.seasons) ? raw.hallOfChampions.seasons : base.hallOfChampions.seasons).map((s) => ({
        ...s,
        team: s.team === "zeva" ? "zeva" : "revline",
        stats: { points: 0, wins: 0, podiums: 0, poles: 0, ...(s.stats || {}) },
      })),
      championDrivers: Array.isArray(raw.hallOfChampions?.championDrivers)
        ? raw.hallOfChampions.championDrivers.map((c) => ({
            ...c,
            stats: { ...emptyStats(), ...(c.stats || {}) },
            gallery: Array.isArray(c.gallery) ? c.gallery : [],
          }))
        : (raw.hallOfChampions?.honours || base.hallOfChampions.honours || []).map((h) => ({
            id: h.id || genId(),
            name: h.name || "",
            photo: h.photo || "",
            status: "Active Drivers",
            stars: h.stars || 0,
            leaguesWon: h.seasonsText || "",
            stats: emptyStats(),
            gallery: [],
          })),
      honours: Array.isArray(raw.hallOfChampions?.honours) ? raw.hallOfChampions.honours : base.hallOfChampions.honours,
    },
    satellite: {
      ...base.satellite,
      ...(raw.satellite || {}),
      socials: migrateSocials(raw.satellite),
      drivers: (Array.isArray(raw.satellite?.drivers) ? raw.satellite.drivers : []).map((d) => ({
        ...d,
        socials: migrateSocials(d),
        stats: { ...emptyStats(), ...(d.stats || {}) },
      })),
      activeLeagues: (Array.isArray(raw.satellite?.activeLeagues) ? raw.satellite.activeLeagues : []).map((l) => ({
        ...l,
        stats: { points: 0, wins: 0, podiums: 0, poles: 0, ...(l.stats || {}) },
      })),
    },
    academy: {
      ...base.academy,
      ...(raw.academy || {}),
      socials: migrateSocials(raw.academy),
      rookies: (Array.isArray(raw.academy?.rookies) ? raw.academy.rookies : []).map((d) => ({
        ...d,
        socials: migrateSocials(d),
        stats: { ...emptyStats(), ...(d.stats || {}) },
      })),
      activities: Array.isArray(raw.academy?.activities) ? raw.academy.activities : [],
    },
    footer: { ...base.footer, ...(raw.footer || {}), socials: migrateSocials(raw.footer) },
    ventraApplications: Array.isArray(raw.ventraApplications) ? raw.ventraApplications : [],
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
      .avx-root { font-family:'Barlow Condensed','Arial Narrow',sans-serif; background:${INK}; color:${TEXT}; }
      .avx-btn-primary { background:${RED}; color:#fff; border:none; }
      .avx-btn-primary:hover { background:${RED_DARK}; }
      .avx-btn-outline { background:transparent; color:${TEXT}; border:1px solid #ccc; }
      .avx-btn-outline:hover { border-color:${TEXT}; }
      .avx-input { background:#fff; color:${TEXT}; border:1px solid #ccc; outline:none; transition:border-color .15s; }
      .avx-input::placeholder { color:#999; }
      .avx-input:focus { border-color:${RED}; }
      .avx-link { color:${MUTED}; background:none; border:none; }
      .avx-link:hover { color:${TEXT}; }
      .avx-card:hover { border-color:#bbb !important; }
      .avx-scrollx { display:flex; overflow-x:auto; scroll-snap-type:x mandatory; -webkit-overflow-scrolling:touch; }
      .avx-scrollx::-webkit-scrollbar { display:none; }
      .avx-scrollx > * { scroll-snap-align:start; flex-shrink:0; }
      .avx-driver-card { background:none; border:none; padding:0; text-align:left; }
      .avx-driver-card:hover { opacity:0.85; }
      .avx-header-sticky { position:sticky; top:0; z-index:50; background:#000000; }
      .avx-menu-btn { background:rgba(255,255,255,0.12); }
      .avx-menu-btn:hover { background:rgba(255,255,255,0.24); }
      .avx-menu-item { background:none; }
      .avx-menu-item:hover { background:#161616; }
      .avx-menu-item:last-child { border-bottom:none !important; }
      .avx-footer-link:hover { color:${RED} !important; }
      .avx-social-btn:hover { border-color:${TEXT}; }
      .avx-ink { color:${TEXT}; }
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
      @keyframes avxDropIn { from { opacity:0; transform:translateX(24px); } to { opacity:1; transform:translateX(0); } }
      @keyframes avxOverlayIn { from { opacity:0; } to { opacity:1; } }
      .avx-root { animation: avxFadeIn .3s ease; }
      .avx-menu-dropdown { animation: avxDropIn .28s cubic-bezier(0.16, 1, 0.3, 1); transform-origin: top right; }
      .avx-menu-overlay { animation: avxOverlayIn .28s ease; }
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
            style={{ width: 44, height: 44, border: "1px solid #ccc", color: TEXT }}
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
  const { t } = useLang();
  return (
    <div className="flex flex-col gap-4">
      {drivers.map((d) => (
        <button
          key={d.id}
          onClick={() => onOpen(d.id)}
          className="avx-driver-card text-left w-full"
          style={{ position: "relative", aspectRatio: "16/10", background: "#111", overflow: "hidden" }}
        >
          <Avatar src={d.photo} fill fallback={d.name?.[0] || "?"} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(90deg, rgba(0,0,0,0.9) 28%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.05) 100%)",
            }}
          />
          <div style={{ position: "absolute", left: 16, top: 14, right: 16 }}>
            <p className="font-black uppercase text-white" style={{ fontSize: 20, lineHeight: 1.05 }}>
              {d.name || "Unnamed"}
            </p>
            <p className="uppercase font-semibold mt-1" style={{ fontSize: 11, color: MUTED, letterSpacing: "0.08em" }}>
              {d.status}
            </p>
          </div>
          <p
            className="font-black"
            style={{ position: "absolute", left: 14, bottom: 4, fontSize: 54, lineHeight: 1, color: RED }}
          >
            #{d.number || "—"}
          </p>
          <div
            className="avx-view-profile-pill absolute flex items-center gap-1 font-bold uppercase"
            style={{ right: 10, bottom: 10, fontSize: 9, letterSpacing: "0.05em", color: "#fff", padding: "5px 8px", background: "rgba(0,0,0,0.6)", border: `1px solid ${RED}` }}
          >
            {t("viewProfile")} <ArrowUpRight size={10} color={RED} />
          </div>
        </button>
      ))}
    </div>
  );
}

function StatGrid({ boxes, title }) {
  const { t } = useLang();
  const heading = title === undefined ? t("career") : title;
  return (
    <>
      {heading && <h2 className="font-black uppercase avx-ink mb-4" style={{ fontSize: 22 }}>{heading}</h2>}
      <div className="grid grid-cols-2 gap-3">
        {boxes.map((box) => (
          <div key={box.label} className="flex flex-col items-center justify-center py-5" style={{ background: "#141414", border: `1px solid ${LINE}` }}>
            <p className="uppercase font-semibold" style={{ fontSize: 11, color: MUTED, letterSpacing: "0.08em" }}>{box.label}</p>
            <p className="font-black mt-1" style={{ fontSize: 30, color: "#fff", lineHeight: 1 }}>{box.value || 0}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function DriverDetailPage({ driver, onBack }) {
  const { t } = useLang();
  if (!driver) return null;
  const s = { ...emptyStats(), ...(driver.stats || {}) };
  const statBoxes = [
    { label: t("statTitles"), value: s.titles },
    { label: t("statRaceWins"), value: s.wins },
    { label: t("statPodiums"), value: s.podiums },
    { label: t("statPoles"), value: s.poles },
    { label: t("statPoints"), value: s.points },
    { label: t("statRaces"), value: s.races },
  ];
  const leagues = (driver.leaguesJoined || "").split(",").map((t) => t.trim()).filter(Boolean);
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{t("backDrivers")}</BackLink>

      <div style={{ marginTop: 24, aspectRatio: "4/5", background: "#141414", overflow: "hidden" }}>
        <Avatar src={driver.photo} fill fallback={driver.name?.[0] || "?"} />
      </div>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>Official Revline AVX Driver</Eyebrow>
        <h1 className="font-black uppercase avx-ink" style={{ fontSize: 44, lineHeight: 1 }}>
          {driver.name}
        </h1>
        <p className="mt-2" style={{ fontSize: 15 }}>
          <span style={{ color: RED, fontWeight: 700 }}>#{driver.number}</span>{" "}
          <span className="uppercase font-bold" style={{ color: MUTED, fontSize: 12, letterSpacing: "0.08em" }}>· {driver.status}</span>
        </p>
        {driver.bio && (
          <p className="uppercase font-semibold mt-2" style={{ color: MUTED, fontSize: 13, letterSpacing: "0.1em" }}>
            {driver.bio}
          </p>
        )}
        {s.nationality && (
          <p className="uppercase font-semibold mt-1" style={{ color: "#3a3a3a", fontSize: 13, letterSpacing: "0.05em" }}>
            {s.nationality}
          </p>
        )}

        <Divider />

        <div className="mb-8">
          <StatGrid boxes={statBoxes} />
        </div>

        {leagues.length > 0 && (
          <div className="mb-8">
            <Eyebrow>{t("leagueHistoryTitle")}</Eyebrow>
            <div className="flex flex-wrap gap-2 mt-2">
              {leagues.map((lg, i) => (
                <span key={i} className="uppercase font-bold" style={{ fontSize: 11, letterSpacing: "0.06em", color: "#fff", padding: "7px 12px", background: "#141414", border: `1px solid ${LINE}` }}>
                  {lg}
                </span>
              ))}
            </div>
          </div>
        )}

        <SocialButtons socials={driver.socials} />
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
              <p className="font-black uppercase avx-ink" style={{ fontSize: 18, lineHeight: 1.1 }}>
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

function DetailPage({ detail, stats, backLabel, onBack, drivers, onOpenDriver }) {
  const { t } = useLang();
  const s = stats ? { points: 0, wins: 0, podiums: 0, poles: 0, ...stats } : null;
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{backLabel}</BackLink>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>{detail.eyebrow}</Eyebrow>
        <h1 className="font-black uppercase avx-ink" style={{ fontSize: 34, lineHeight: 1.05 }}>
          {detail.title}
        </h1>
      </div>

      <div style={{ marginTop: 20 }}>
        <ImageCarousel images={detail.images} />
      </div>

      <Divider />

      <div className="mb-6">
        <LineupList lineup={detail.lineup} label={`${t("activeLineup")} · ${detail.carCode || detail.title}`} />
      </div>

      {s && (
        <div className="mb-6">
          <StatGrid
            boxes={[
              { label: t("statPoints"), value: s.points },
              { label: t("statWins"), value: s.wins },
              { label: t("statPodium"), value: s.podiums },
              { label: t("statPole"), value: s.poles },
            ]}
            title=""
          />
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  HALL OF CHAMPIONS PAGE                                                */
/* ---------------------------------------------------------------------- */

function HallHubPage({ data, onBack, onOpenConstructors, onOpenDrivers }) {
  const { t } = useLang();
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{t("backHome")}</BackLink>

      <div className="flex flex-col gap-4 mt-8">
        <button onClick={onOpenConstructors} className="avx-hall-banner block w-full text-left" style={{ position: "relative", aspectRatio: "4/5", overflow: "hidden", background: "#141414", border: "none", padding: 0 }}>
          {data.constructorsCardImage ? (
            <img src={data.constructorsCardImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
          )}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)" }} />
          <p className="font-black uppercase text-white" style={{ position: "absolute", left: 20, bottom: 20, right: 20, fontSize: 26, lineHeight: 1.05 }}>
            Constructors Champions
          </p>
        </button>

        <button onClick={onOpenDrivers} className="avx-hall-banner block w-full text-left" style={{ position: "relative", aspectRatio: "4/5", overflow: "hidden", background: "#141414", border: "none", padding: 0 }}>
          {data.driversCardImage ? (
            <img src={data.driversCardImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
          )}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.85) 100%)" }} />
          <p className="font-black uppercase text-white" style={{ position: "absolute", left: 20, bottom: 20, right: 20, fontSize: 26, lineHeight: 1.05 }}>
            Drivers Champions
          </p>
        </button>
      </div>
    </div>
  );
}

function ConstructorsPickerPage({ data, mainTeamName, satelliteName, onBack, onOpenTeam }) {
  const { t } = useLang();
  const totalStars = (key) => data.seasons.filter((s) => s.team === key).reduce((sum, s) => sum + (s.stars || 0), 0);
  const teams = [
    { key: "revline", name: mainTeamName || "Revline AVX" },
    { key: "zeva", name: satelliteName || "Zeva Forge" },
  ];
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{t("backHallOfFame")}</BackLink>

      <div style={{ marginTop: 28 }}>
        <Eyebrow>Hall of Fame</Eyebrow>
        <h1 className="font-black uppercase avx-ink mb-8" style={{ fontSize: 32, lineHeight: 1 }}>
          {t("constructorsChampionsTitle")}
        </h1>
      </div>

      <div className="flex flex-col gap-4">
        {teams.map((team) => {
          const bg = data.teamCardImages?.[team.key];
          return (
            <button
              key={team.key}
              onClick={() => onOpenTeam(team.key)}
              className="avx-card text-left"
              style={{ position: "relative", overflow: "hidden", aspectRatio: "5/2", background: "#141414", border: `1px solid ${LINE}`, padding: 0 }}
            >
              {bg && <img src={bg} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
              <div style={{ position: "absolute", inset: 0, background: bg ? "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.75) 100%)" : "none" }} />
              <div style={{ position: "absolute", left: 20, right: 20, bottom: 18 }}>
                <p className="uppercase font-normal" style={{ fontSize: 11, letterSpacing: "0.15em", color: "#c9c9c9" }}>Champions History</p>
                <p className="font-black uppercase text-white mt-1" style={{ fontSize: 24 }}>{team.name}</p>
                <div className="flex items-center justify-between mt-3">
                  <Stars count={totalStars(team.key)} size={18} />
                  <ChevronRight size={20} color={RED} />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ConstructorsTeamPage({ data, teamKey, teamName, onBack }) {
  const { t } = useLang();
  const seasons = data.seasons.filter((s) => s.team === teamKey);
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{t("backConstructors")}</BackLink>

      <div className="flex flex-col mt-6">
        {seasons.map((s, i) => {
          const stats = { points: 0, wins: 0, podiums: 0, poles: 0, ...(s.stats || {}) };
          const statBoxes = [
            { label: t("statPoints"), value: stats.points },
            { label: t("statWins"), value: stats.wins },
            { label: t("statPodium"), value: stats.podiums },
            { label: t("statPole"), value: stats.poles },
          ];
          return (
            <div key={s.id} className="py-5" style={i === 0 ? {} : { borderTop: `1px solid ${LINE}` }}>
              <span className="font-semibold" style={{ color: RED, fontSize: 12 }}>{s.tag}</span>
              <p className="font-black uppercase avx-ink mt-1" style={{ fontSize: 22 }}>
                {s.detail?.title || teamName}
              </p>
              <p className="mt-1" style={{ color: MUTED, fontSize: 14 }}>{s.desc}</p>
              <p className="uppercase font-bold mt-2" style={{ fontSize: 12, color: "#3a3a3a" }}>{s.achievement}</p>

              <div className="mt-4">
                <ImageCarousel images={s.detail?.images} />
              </div>
              <div className="mt-4">
                <LineupList
                  lineup={s.detail?.lineup || []}
                  label={`${t("lineUpHistory")} · ${s.detail?.carCode || s.detail?.title || teamName}`}
                />
              </div>
              <div className="mt-4">
                <StatGrid boxes={statBoxes} title="" />
              </div>
            </div>
          );
        })}
        {!seasons.length && <p style={{ color: MUTED, fontSize: 14 }}>Belum ada riwayat season untuk tim ini.</p>}
      </div>
    </div>
  );
}

function DriversChampionsPage({ champions, onBack, onOpenChampion }) {
  const { t } = useLang();
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{t("backHallOfFame")}</BackLink>

      <div style={{ marginTop: 28 }}>
        <Eyebrow>Hall of Fame</Eyebrow>
        <h1 className="font-black uppercase avx-ink mb-6" style={{ fontSize: 32, lineHeight: 1 }}>
          {t("driversChampionsTitle")}
        </h1>
      </div>

      <div className="flex flex-col gap-4">
        {champions.map((c) => (
          <button
            key={c.id}
            onClick={() => onOpenChampion(c.id)}
            className="avx-driver-card text-left w-full"
            style={{ position: "relative", aspectRatio: "16/10", background: "#111", overflow: "hidden" }}
          >
            <Avatar src={c.photo} fill fallback={c.name?.[0] || "?"} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,0.9) 28%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.05) 100%)" }} />
            <div style={{ position: "absolute", left: 16, top: 14, right: 16 }}>
              <p className="font-black uppercase text-white" style={{ fontSize: 20, lineHeight: 1.05 }}>{c.name}</p>
              <p className="uppercase font-semibold mt-1" style={{ fontSize: 11, color: MUTED, letterSpacing: "0.08em" }}>{c.status}</p>
            </div>
            <div style={{ position: "absolute", left: 16, bottom: 12 }}>
              <Stars count={c.stars || 0} size={16} />
            </div>
          </button>
        ))}
        {!champions.length && <p style={{ color: MUTED, fontSize: 14 }}>Belum ada driver champion yang ditambahkan.</p>}
      </div>
    </div>
  );
}

function ChampionDriverDetailPage({ champion, onBack }) {
  const { t } = useLang();
  const [showStats, setShowStats] = useState(false);
  if (!champion) return null;
  const s = { ...emptyStats(), ...(champion.stats || {}) };
  const statBoxes = [
    { label: t("statTitles"), value: s.titles },
    { label: t("statRaceWins"), value: s.wins },
    { label: t("statPodiums"), value: s.podiums },
    { label: t("statPoles"), value: s.poles },
    { label: t("statPoints"), value: s.points },
    { label: t("statRaces"), value: s.races },
  ];
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{t("backDriversChampions")}</BackLink>

      <div style={{ marginTop: 24, aspectRatio: "4/5", background: "#141414", overflow: "hidden" }}>
        <Avatar src={champion.photo} fill fallback={champion.name?.[0] || "?"} />
      </div>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>Hall of Fame</Eyebrow>
        <h1 className="font-black uppercase avx-ink" style={{ fontSize: 38, lineHeight: 1 }}>{champion.name}</h1>
        <p className="uppercase font-bold mt-2" style={{ color: MUTED, fontSize: 12, letterSpacing: "0.08em" }}>{champion.status}</p>

        <button
          onClick={() => setShowStats((v) => !v)}
          className="avx-btn-outline flex items-center justify-center gap-2 py-3 mt-5 font-bold uppercase text-sm w-full"
        >
          {showStats ? t("sembunyikanStatistik") : t("lihatStatistik")}
        </button>

        {showStats && (
          <div className="mt-6">
            <div className="mb-4">
              <Stars count={champion.stars || 0} size={20} />
            </div>
            <div className="mb-6">
              <StatGrid boxes={statBoxes} title="" />
            </div>
            {champion.leaguesWon && (
              <div className="mb-2">
                <Eyebrow>{t("leaguesWon")}</Eyebrow>
                <div className="flex flex-wrap gap-2 mt-2">
                  {champion.leaguesWon.split(",").map((t) => t.trim()).filter(Boolean).map((lg, i) => (
                    <span key={i} className="uppercase font-bold" style={{ fontSize: 11, letterSpacing: "0.06em", color: "#fff", padding: "7px 12px", background: "#141414", border: `1px solid ${LINE}` }}>
                      {lg}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {champion.gallery?.length > 0 && (
          <div className="mt-8">
            <Divider />
            <Eyebrow>{t("championGallery")}</Eyebrow>
            <div className="flex flex-col gap-6 mt-4">
              {champion.gallery.map((g, i) => (
                <div key={i}>
                  <div style={{ aspectRatio: "4/5", background: "#141414", overflow: "hidden" }}>
                    {g.image ? (
                      <img src={g.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
                    )}
                  </div>
                  {g.title && <p className="font-bold uppercase avx-ink mt-2 text-center" style={{ fontSize: 14 }}>{g.title}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  LANDING PAGE                                                          */
/* ---------------------------------------------------------------------- */

function HomePage({ state, onLogoTap, onHall, onOpenLeaguesPage, onOpenDriversPage, onOpenSatellitePage, onOpenAcademyPage, onOpenVentraPage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useLang();

  const titleWords = (state.hero.title || "").trim().split(/\s+/);
  const titleFirst = titleWords[0] || "REVLINE";
  const titleRest = titleWords.slice(1).join(" ");

  const menuItems = [
    { label: t("menuHome"), action: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    { label: t("menuHall"), action: onHall },
    { label: t("menuLeague"), action: onOpenLeaguesPage },
    { label: t("menuPilot"), action: onOpenDriversPage },
    { label: t("menuSatellite"), action: onOpenSatellitePage },
    { label: t("menuAcademy"), action: onOpenAcademyPage },
    { label: "Join To The Team", action: onOpenVentraPage },
  ];

  return (
    <div className="avx-root min-h-screen">
      <div className="avx-header-sticky flex items-center justify-between px-6 py-3.5">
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
            style={{ padding: "9px 16px", borderRadius: 999, border: "1.5px solid #fff", color: "#fff" }}
          >
            <Menu size={15} /> {t("menuBtn")}
          </button>

          {menuOpen && (
            <>
              <div onClick={() => setMenuOpen(false)} className="avx-menu-overlay" style={{ position: "fixed", inset: 0, zIndex: 40, background: "rgba(0,0,0,0.35)" }} />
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

      <div style={{ width: "100%", aspectRatio: "16/9", background: "#141414", overflow: "hidden" }}>
        {state.hero.heroImage ? (
          <img src={state.hero.heroImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
        )}
      </div>

      <div className="px-6 pt-8">
        <h1 className="font-black uppercase avx-ink" style={{ fontSize: 42, lineHeight: 0.98 }}>
          {state.hero.title}
        </h1>
        <p className="mt-5" style={{ color: "#3a3a3a", fontSize: 16, lineHeight: 1.6, whiteSpace: "pre-line" }}>
          {state.hero.tagline}
        </p>
      </div>

      {state.hero.leaguesParticipated.length > 0 && (
        <div className="px-6 mt-12">
          <Divider />
          <h2 className="font-black uppercase avx-ink mb-6" style={{ fontSize: 28 }}>{t("leaguesParticipatedTitle")}</h2>

          <div className="flex flex-col gap-8">
            {state.hero.leaguesParticipated.map((lg) => (
              <div key={lg.id}>
                <div style={{ aspectRatio: "1/1", background: "#141414", overflow: "hidden" }}>
                  {lg.image ? (
                    <img src={lg.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
                  )}
                </div>
                <p className="font-black uppercase avx-ink mt-3" style={{ fontSize: 20 }}>{lg.title}</p>
                {lg.description && (
                  <p className="mt-1" style={{ color: MUTED, fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-line" }}>{lg.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-14" style={{ width: "100%", aspectRatio: "4/3", background: "#141414", overflow: "hidden" }}>
        {state.hero.bottomImage ? (
          <img src={state.hero.bottomImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
        )}
      </div>

      <p className="px-6 py-8" style={{ color: MUTED_DARK, fontSize: 12 }}>
        © {new Date().getFullYear()} {state.hero.title}
        <br />
        FR Legends Motorsport
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  THE FAMILY — full Official Drivers page                              */
/* ---------------------------------------------------------------------- */

function DriversPage({ drivers, onBack, onOpenDriver }) {
  const { t } = useLang();
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{t("backHome")}</BackLink>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>The Pilot</Eyebrow>
        <h1 className="font-black uppercase avx-ink mb-6" style={{ fontSize: 38, lineHeight: 1 }}>
          {t("officialDrivers")}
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
  const { t } = useLang();
  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>{t("backHome")}</BackLink>

      <div style={{ marginTop: 24 }}>
        <Eyebrow>Current Race</Eyebrow>
        <h1 className="font-black uppercase avx-ink mb-6" style={{ fontSize: 38, lineHeight: 1 }}>
          {t("activeLeagueTitle")}
        </h1>
      </div>

      <div className="flex flex-col gap-5">
        {leagues.map((lg) => {
          const stats = { points: 0, wins: 0, podiums: 0, poles: 0, ...(lg.stats || {}) };
          return (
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
                  <p className="font-black uppercase avx-ink mt-1" style={{ fontSize: 22 }}>{lg.cardTitle}</p>
                </div>
                <ChevronRight size={22} color={MUTED} />
              </div>
              <p style={{ color: MUTED, fontSize: 12 }}>
                Points {stats.points} · Wins {stats.wins} · Podium {stats.podiums} · Pole {stats.poles}
              </p>
            </button>
          );
        })}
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

// Editor statistik karier driver (Titles, Wins, Podiums, Poles, Points, Races,
// Nationality) untuk grid "Career" di halaman profil driver.
// Editor galeri foto juara (dipakai di "Drivers Champions") - list foto 4:5
// dengan judul di bawahnya, bisa tambah/hapus item.
function ChampionGalleryEditor({ value, onChange }) {
  const items = value || [];
  const update = (idx, patch) => onChange(items.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  const remove = (idx) => onChange(items.filter((_, i) => i !== idx));
  const add = () => onChange([...items, { id: genId(), image: "", title: "" }]);
  return (
    <Field label="Champion Gallery">
      <div className="flex flex-col gap-4 mb-2">
        {items.map((it, idx) => (
          <div key={it.id || idx} style={{ border: `1px solid ${LINE}`, padding: 10 }}>
            <ImageUploadField value={it.image} onChange={(url) => update(idx, { image: url })} aspect="4/5" />
            <input
              value={it.title}
              onChange={(e) => update(idx, { title: e.target.value })}
              placeholder="Judul foto"
              className="avx-input w-full px-3 py-2 text-sm mt-2"
            />
            <button onClick={() => remove(idx)} className="avx-link mt-2 text-xs font-bold uppercase">Hapus foto ini</button>
          </div>
        ))}
      </div>
      <button onClick={add} className="avx-btn-outline w-full py-2.5 font-bold uppercase text-xs">+ Tambah Foto Gallery</button>
    </Field>
  );
}

function DriverStatsEditor({ value, onChange }) {
  const s = { ...emptyStats(), ...(value || {}) };
  const numberFields = [
    ["titles", "Titles"],
    ["wins", "Race Wins"],
    ["podiums", "Podiums"],
    ["poles", "Poles"],
    ["points", "Points"],
    ["races", "Races"],
  ];
  return (
    <Field label="Career Stats">
      <div className="grid grid-cols-2 gap-2 mb-2">
        {numberFields.map(([key, label]) => (
          <div key={key}>
            <p className="uppercase font-semibold mb-1" style={{ fontSize: 10, color: MUTED, letterSpacing: "0.08em" }}>{label}</p>
            <input
              type="number"
              value={s[key]}
              onChange={(e) => onChange({ ...s, [key]: Number(e.target.value) })}
              className="avx-input w-full px-3 py-2 text-sm"
            />
          </div>
        ))}
      </div>
      <p className="uppercase font-semibold mb-1" style={{ fontSize: 10, color: MUTED, letterSpacing: "0.08em" }}>Nationality</p>
      <input
        value={s.nationality}
        onChange={(e) => onChange({ ...s, nationality: e.target.value })}
        placeholder="Contoh: Indonesia"
        className="avx-input w-full px-3 py-2 text-sm"
      />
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
          <p className="avx-ink font-black uppercase text-sm">{title}</p>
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
        <h3 className="font-black uppercase avx-ink text-lg">{title}</h3>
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

function AdminRow({ title, subtitle, onEdit, onMoveUp, onMoveDown }) {
  return (
    <div className="flex items-center justify-between w-full py-3" style={{ borderTop: `1px solid ${LINE}` }}>
      <button onClick={onEdit} className="text-left flex-1" style={{ background: "none", border: "none" }}>
        <p className="font-bold avx-ink text-sm">{title}</p>
        {subtitle && <p style={{ color: MUTED, fontSize: 12 }}>{subtitle}</p>}
      </button>
      {(onMoveUp || onMoveDown) && (
        <div className="flex items-center gap-1 mr-2">
          <button onClick={onMoveUp} disabled={!onMoveUp} className="avx-link" style={{ opacity: onMoveUp ? 1 : 0.25, padding: 4 }} aria-label="Naikkan urutan">▲</button>
          <button onClick={onMoveDown} disabled={!onMoveDown} className="avx-link" style={{ opacity: onMoveDown ? 1 : 0.25, padding: 4 }} aria-label="Turunkan urutan">▼</button>
        </div>
      )}
      <button onClick={onEdit} style={{ background: "none", border: "none" }}>
        <Pencil size={15} color={MUTED} />
      </button>
    </div>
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
  const moveLeague = (index, dir) => {
    const list = [...state.activeLeagues];
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    update({ activeLeagues: list });
  };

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

  // ---- Drivers Champions ----
  const saveChampion = (item) => {
    const list = state.hallOfChampions.championDrivers;
    const exists = list.some((c) => c.id === item.id);
    update({ hallOfChampions: { ...state.hallOfChampions, championDrivers: exists ? list.map((c) => (c.id === item.id ? item : c)) : [...list, item] } });
    setEditing(null);
  };
  const deleteChampion = (id) => { update({ hallOfChampions: { ...state.hallOfChampions, championDrivers: state.hallOfChampions.championDrivers.filter((c) => c.id !== id) } }); setEditing(null); };

  // ---- Home - Leagues Participated ----
  const saveHomeLeague = (item) => {
    const list = state.hero.leaguesParticipated;
    const exists = list.some((l) => l.id === item.id);
    update({ hero: { ...state.hero, leaguesParticipated: exists ? list.map((l) => (l.id === item.id ? item : l)) : [...list, item] } });
    setEditing(null);
  };

  // ---- Satellite - Current League ----
  const saveSatelliteLeague = (item) => {
    const list = state.satellite.activeLeagues;
    const exists = list.some((l) => l.id === item.id);
    update({ satellite: { ...state.satellite, activeLeagues: exists ? list.map((l) => (l.id === item.id ? item : l)) : [...list, item] } });
    setEditing(null);
  };
  const deleteSatelliteLeague = (id) => { update({ satellite: { ...state.satellite, activeLeagues: state.satellite.activeLeagues.filter((l) => l.id !== id) } }); setEditing(null); };

  // ---- Satellite - The Driver ----
  const saveSatelliteDriver = (item) => {
    const list = state.satellite.drivers;
    const exists = list.some((d) => d.id === item.id);
    update({ satellite: { ...state.satellite, drivers: exists ? list.map((d) => (d.id === item.id ? item : d)) : [...list, item] } });
    setEditing(null);
  };
  const deleteSatelliteDriver = (id) => { update({ satellite: { ...state.satellite, drivers: state.satellite.drivers.filter((d) => d.id !== id) } }); setEditing(null); };

  // ---- Academy - Activity Gallery ----
  const saveAcademyActivity = (item) => {
    const list = state.academy.activities;
    const exists = list.some((a) => a.id === item.id);
    update({ academy: { ...state.academy, activities: exists ? list.map((a) => (a.id === item.id ? item : a)) : [...list, item] } });
    setEditing(null);
  };
  const deleteAcademyActivity = (id) => { update({ academy: { ...state.academy, activities: state.academy.activities.filter((a) => a.id !== id) } }); setEditing(null); };

  // ---- Academy - The Rookie ----
  const saveAcademyRookie = (item) => {
    const list = state.academy.rookies;
    const exists = list.some((d) => d.id === item.id);
    update({ academy: { ...state.academy, rookies: exists ? list.map((d) => (d.id === item.id ? item : d)) : [...list, item] } });
    setEditing(null);
  };
  const deleteAcademyRookie = (id) => { update({ academy: { ...state.academy, rookies: state.academy.rookies.filter((d) => d.id !== id) } }); setEditing(null); };
  const deleteHomeLeague = (id) => { update({ hero: { ...state.hero, leaguesParticipated: state.hero.leaguesParticipated.filter((l) => l.id !== id) } }); setEditing(null); };

  return (
    <div className="avx-root min-h-screen px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-black uppercase avx-ink text-xl">Admin Panel</h1>
        <button onClick={onExit} className="avx-btn-outline px-3 py-2 text-xs font-bold uppercase">Exit</button>
      </div>

      {/* Hero */}
      <AdminSection title="Home - Hero">
        <Field label="Logo utama (header)">
          <ImageUploadField value={state.hero.logo} onChange={(url) => update({ hero: { ...state.hero, logo: url } })} aspect="1/1" />
        </Field>
        <Field label="Hero image (16:9, di atas halaman Home)">
          <ImageUploadField value={state.hero.heroImage} onChange={(url) => update({ hero: { ...state.hero, heroImage: url } })} aspect="16/9" />
        </Field>
        <Field label="Eyebrow"><TextInput value={state.hero.eyebrow} onChange={(e) => update({ hero: { ...state.hero, eyebrow: e.target.value } })} /></Field>
        <Field label="Title"><TextInput value={state.hero.title} onChange={(e) => update({ hero: { ...state.hero, title: e.target.value } })} /></Field>
        <Field label="Deskripsi tim"><TextArea value={state.hero.tagline} onChange={(e) => update({ hero: { ...state.hero, tagline: e.target.value } })} /></Field>
        <Field label="Bottom image (4:3, PNG didukung, di paling bawah Home)">
          <ImageUploadField value={state.hero.bottomImage} onChange={(url) => update({ hero: { ...state.hero, bottomImage: url } })} aspect="4/3" />
        </Field>
      </AdminSection>

      {/* Leagues Participated (Home) */}
      <AdminSection
        title="Home - Leagues Participated"
        onAdd={() => setEditing({ type: "homeLeague", item: { id: genId(), image: "", title: "", description: "" } })}
      >
        {state.hero.leaguesParticipated.map((lg) => (
          <AdminRow key={lg.id} title={lg.title || "Untitled"} onEdit={() => setEditing({ type: "homeLeague", item: lg })} />
        ))}
      </AdminSection>

      {/* Active Leagues */}
      <AdminSection title="Active Leagues" onAdd={() => setEditing({ type: "league", item: { id: genId(), tag: "", cardTitle: "", cover: "", stats: { points: 0, wins: 0, podiums: 0, poles: 0 }, detail: emptyDetail("", "") } })}>
        {state.activeLeagues.map((l, i) => (
          <AdminRow
            key={l.id}
            title={l.cardTitle || "Untitled"}
            subtitle={l.tag}
            onEdit={() => setEditing({ type: "league", item: l })}
            onMoveUp={i > 0 ? () => moveLeague(i, -1) : null}
            onMoveDown={i < state.activeLeagues.length - 1 ? () => moveLeague(i, 1) : null}
          />
        ))}
      </AdminSection>

      {/* Official Drivers */}
      <AdminSection title="Official Drivers" onAdd={() => setEditing({ type: "driver", item: { id: genId(), name: "", number: "", photo: "", status: "Active Drivers", bio: "", leaguesJoined: "", socials: emptySocials(), stats: emptyStats() } })}>
        {state.drivers.map((d) => (
          <AdminRow key={d.id} title={`${d.name} #${d.number}`} subtitle={d.status} onEdit={() => setEditing({ type: "driver", item: d })} />
        ))}
      </AdminSection>

      {/* Hall of Fame intro */}
      <AdminSection title="Hall of Fame - Intro">
        <Field label="Intro text"><TextArea value={state.hallOfChampions.intro} onChange={(e) => update({ hallOfChampions: { ...state.hallOfChampions, intro: e.target.value } })} /></Field>
        <Field label="Background kartu Constructors Champions (4:5)">
          <ImageUploadField value={state.hallOfChampions.constructorsCardImage} onChange={(url) => update({ hallOfChampions: { ...state.hallOfChampions, constructorsCardImage: url } })} aspect="4/5" />
        </Field>
        <Field label="Background kartu Drivers Champions (4:5)">
          <ImageUploadField value={state.hallOfChampions.driversCardImage} onChange={(url) => update({ hallOfChampions: { ...state.hallOfChampions, driversCardImage: url } })} aspect="4/5" />
        </Field>
        <Field label={`Background kartu ${state.hero.title} di Constructors Champions (rasio 5:2, contoh 1000x400px)`}>
          <ImageUploadField
            value={state.hallOfChampions.teamCardImages.revline}
            onChange={(url) => update({ hallOfChampions: { ...state.hallOfChampions, teamCardImages: { ...state.hallOfChampions.teamCardImages, revline: url } } })}
            aspect="5/2"
          />
        </Field>
        <Field label={`Background kartu ${state.satellite.name} di Constructors Champions (rasio 5:2, contoh 1000x400px)`}>
          <ImageUploadField
            value={state.hallOfChampions.teamCardImages.zeva}
            onChange={(url) => update({ hallOfChampions: { ...state.hallOfChampions, teamCardImages: { ...state.hallOfChampions.teamCardImages, zeva: url } } })}
            aspect="5/2"
          />
        </Field>
      </AdminSection>

      {/* Seasons */}
      <AdminSection
        title="Constructors Champions - Seasons"
        onAdd={() => setEditing({ type: "season", item: { id: genId(), tag: "", achievement: "World Constructors Champions", desc: "", podiums: 0, stars: 0, team: "revline", detail: emptyDetail("", "") } })}
      >
        {state.hallOfChampions.seasons.map((s) => (
          <AdminRow key={s.id} title={s.detail?.title || "Untitled"} subtitle={`${s.tag} · ${s.team === "zeva" ? state.satellite.name : state.hero.title}`} onEdit={() => setEditing({ type: "season", item: s })} />
        ))}
      </AdminSection>

      {/* Drivers Champions */}
      <AdminSection
        title="Drivers Champions"
        onAdd={() => setEditing({ type: "champion", item: { id: genId(), name: "", photo: "", status: "Active Drivers", stars: 0, leaguesWon: "", stats: emptyStats(), gallery: [] } })}
      >
        {state.hallOfChampions.championDrivers.map((c) => (
          <AdminRow key={c.id} title={c.name || "Untitled"} subtitle={`${c.stars || 0} star(s)`} onEdit={() => setEditing({ type: "champion", item: c })} />
        ))}
      </AdminSection>

      {/* Satellite */}
      <AdminSection title="Satellite Team">
        <Field label="Logo Zeva Forge">
          <ImageUploadField value={state.satellite.logo} onChange={(url) => update({ satellite: { ...state.satellite, logo: url } })} aspect="1/1" />
        </Field>
        <Field label="Banner image (16:9)">
          <ImageUploadField value={state.satellite.bannerImage} onChange={(url) => update({ satellite: { ...state.satellite, bannerImage: url } })} aspect="16/9" />
        </Field>
        <Field label="Name"><TextInput value={state.satellite.name} onChange={(e) => update({ satellite: { ...state.satellite, name: e.target.value } })} /></Field>
        <Field label="Tagline"><TextInput value={state.satellite.tagline} onChange={(e) => update({ satellite: { ...state.satellite, tagline: e.target.value } })} /></Field>
        <Field label="Description"><TextArea value={state.satellite.description} onChange={(e) => update({ satellite: { ...state.satellite, description: e.target.value } })} /></Field>
        <SocialLinksEditor value={state.satellite.socials} onChange={(socials) => update({ satellite: { ...state.satellite, socials } })} />
      </AdminSection>

      <AdminSection
        title="Satellite - Current League"
        onAdd={() => setEditing({ type: "satelliteLeague", item: { id: genId(), tag: "", cardTitle: "", cover: "", stats: { points: 0, wins: 0, podiums: 0, poles: 0 }, detail: emptyDetail("", "") } })}
      >
        {state.satellite.activeLeagues.map((l) => (
          <AdminRow key={l.id} title={l.cardTitle || "Untitled"} subtitle={l.tag} onEdit={() => setEditing({ type: "satelliteLeague", item: l })} />
        ))}
      </AdminSection>

      <AdminSection
        title="Satellite - The Driver"
        onAdd={() => setEditing({ type: "satelliteDriver", item: { id: genId(), name: "", number: "", photo: "", status: "Active Drivers", bio: "", leaguesJoined: "", socials: emptySocials(), stats: emptyStats() } })}
      >
        {state.satellite.drivers.map((d) => (
          <AdminRow key={d.id} title={`${d.name} #${d.number}`} subtitle={d.status} onEdit={() => setEditing({ type: "satelliteDriver", item: d })} />
        ))}
      </AdminSection>

      {/* Academy */}
      <AdminSection title="Academy">
        <Field label="Logo Academy">
          <ImageUploadField value={state.academy.logo} onChange={(url) => update({ academy: { ...state.academy, logo: url } })} aspect="1/1" />
        </Field>
        <Field label="Banner image (16:9)">
          <ImageUploadField value={state.academy.bannerImage} onChange={(url) => update({ academy: { ...state.academy, bannerImage: url } })} aspect="16/9" />
        </Field>
        <Field label="Name"><TextInput value={state.academy.name} onChange={(e) => update({ academy: { ...state.academy, name: e.target.value } })} /></Field>
        <Field label="Tagline"><TextInput value={state.academy.tagline} onChange={(e) => update({ academy: { ...state.academy, tagline: e.target.value } })} /></Field>
        <Field label="Description"><TextArea value={state.academy.description} onChange={(e) => update({ academy: { ...state.academy, description: e.target.value } })} /></Field>
        <SocialLinksEditor value={state.academy.socials} onChange={(socials) => update({ academy: { ...state.academy, socials } })} />
      </AdminSection>

      <AdminSection
        title="Academy - Activity Gallery"
        onAdd={() => setEditing({ type: "academyActivity", item: { id: genId(), image: "", caption: "" } })}
      >
        {state.academy.activities.map((a) => (
          <AdminRow key={a.id} title={a.caption || "Untitled"} onEdit={() => setEditing({ type: "academyActivity", item: a })} />
        ))}
      </AdminSection>

      <AdminSection
        title="Academy - The Rookie"
        onAdd={() => setEditing({ type: "academyRookie", item: { id: genId(), name: "", number: "", photo: "", status: "Active Drivers", bio: "", leaguesJoined: "", socials: emptySocials(), stats: emptyStats() } })}
      >
        {state.academy.rookies.map((d) => (
          <AdminRow key={d.id} title={`${d.name} #${d.number}`} subtitle={d.status} onEdit={() => setEditing({ type: "academyRookie", item: d })} />
        ))}
      </AdminSection>

      {/* Footer */}
      <AdminSection title={`Ventra La Masia - Pendaftar (${state.ventraApplications.length})`}>
        {state.ventraApplications.length === 0 && (
          <p style={{ color: MUTED, fontSize: 13 }}>Belum ada yang mendaftar.</p>
        )}
        <div className="flex flex-col gap-4">
          {state.ventraApplications.map((a) => (
            <div key={a.id} style={{ border: `1px solid ${LINE}`, padding: 14, background: "#fafafa" }}>
              <div className="flex items-center justify-between mb-1">
                <p className="font-bold avx-ink" style={{ fontSize: 16 }}>{a.name || "(Tanpa nama)"}</p>
                <button
                  onClick={() => update({ ventraApplications: state.ventraApplications.filter((x) => x.id !== a.id) })}
                  className="avx-link text-xs font-bold uppercase"
                >
                  Hapus
                </button>
              </div>
              <p className="mb-3" style={{ color: MUTED, fontSize: 12 }}>{new Date(a.submittedAt).toLocaleString("id-ID")}</p>

              <div className="flex flex-col gap-1.5">
                <p style={{ fontSize: 13 }}>
                  <span className="font-bold avx-ink">Kontrol: </span>
                  <span style={{ color: "#333" }}>{a.control || "-"}</span>
                </p>
                <p style={{ fontSize: 13 }}>
                  <span className="font-bold avx-ink">Tim sekarang: </span>
                  <span style={{ color: "#333" }}>{a.currentTeam || "-"}</span>
                </p>
                <p style={{ fontSize: 13 }}>
                  <span className="font-bold avx-ink">Pernah di tim: </span>
                  <span style={{ color: "#333" }}>{a.pastTeams || "-"}</span>
                </p>
                <p style={{ fontSize: 13 }}>
                  <span className="font-bold avx-ink">Bersedia pindah: </span>
                  <span style={{ color: "#333" }}>{a.willingToLeave || "-"}</span>
                </p>
                <p style={{ fontSize: 13 }}>
                  <span className="font-bold avx-ink">Pengalaman: </span>
                  <span style={{ color: "#333" }}>{a.experience || "-"}</span>
                </p>
                <p style={{ fontSize: 13 }}>
                  <span className="font-bold avx-ink">Statistik: </span>
                  <span style={{ color: "#333" }}>
                    Race {a.stats?.race || 0} · Wins {a.stats?.wins || 0} · Podium {a.stats?.podium || 0} · Pole {a.stats?.pole || 0}
                  </span>
                </p>
              </div>

              <a
                href={`https://wa.me/${toWhatsAppNumber(a.whatsapp)}`}
                target="_blank"
                rel="noreferrer"
                className="avx-btn-outline flex items-center justify-center gap-2 py-2 font-bold uppercase text-xs mt-3"
              >
                Hubungi via WhatsApp ({a.whatsapp})
              </a>
            </div>
          ))}
        </div>
      </AdminSection>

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
          <Field label="Race Stats (Points / Wins / Podium / Pole)">
            <div className="grid grid-cols-2 gap-2">
              {["points", "wins", "podiums", "poles"].map((k) => (
                <input
                  key={k}
                  type="number"
                  placeholder={k}
                  value={editing.item.stats?.[k] || 0}
                  onChange={(e) => setEditing({ ...editing, item: { ...editing.item, stats: { ...editing.item.stats, [k]: Number(e.target.value) } } })}
                  className="avx-input w-full px-3 py-2 text-sm"
                />
              ))}
            </div>
          </Field>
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
          <Field label="Leagues joined (pisahkan dengan koma)"><TextInput placeholder="Contoh: F1, GT3, Hypercar" value={editing.item.leaguesJoined || ""} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, leaguesJoined: e.target.value } })} /></Field>
          <DriverStatsEditor value={editing.item.stats} onChange={(stats) => setEditing({ ...editing, item: { ...editing.item, stats } })} />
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
          <Field label="Team">
            <select className="avx-input w-full px-3 py-2.5 text-sm" value={editing.item.team || "revline"} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, team: e.target.value } })}>
              <option value="revline">{state.hero.title}</option>
              <option value="zeva">{state.satellite.name}</option>
            </select>
          </Field>
          <Field label="Achievement"><TextInput value={editing.item.achievement} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, achievement: e.target.value } })} /></Field>
          <Field label="Short description"><TextArea value={editing.item.desc} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, desc: e.target.value } })} /></Field>
          <Field label="Stars (bintang untuk season ini)"><TextInput type="number" min="0" max="5" value={editing.item.stars || 0} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, stars: Number(e.target.value) } })} /></Field>
          <DetailEditorFields detail={editing.item.detail} onChange={(d) => setEditing({ ...editing, item: { ...editing.item, detail: d } })} />
          <Field label="Race Stats (Points / Wins / Podium / Pole)">
            <div className="grid grid-cols-2 gap-2">
              {["points", "wins", "podiums", "poles"].map((k) => (
                <input
                  key={k}
                  type="number"
                  placeholder={k}
                  value={editing.item.stats?.[k] || 0}
                  onChange={(e) => setEditing({ ...editing, item: { ...editing.item, stats: { ...editing.item.stats, [k]: Number(e.target.value) } } })}
                  className="avx-input w-full px-3 py-2 text-sm"
                />
              ))}
            </div>
          </Field>
          <button onClick={() => saveSeason(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}

      {editing?.type === "champion" && (
        <ModalShell
          title="Edit Champion Driver"
          onClose={() => setEditing(null)}
          onDelete={state.hallOfChampions.championDrivers.some((c) => c.id === editing.item.id) ? () => deleteChampion(editing.item.id) : null}
        >
          <Field label="Name"><TextInput value={editing.item.name} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, name: e.target.value } })} /></Field>
          <Field label="Photo (4:5)">
            <ImageUploadField value={editing.item.photo} onChange={(url) => setEditing({ ...editing, item: { ...editing.item, photo: url } })} aspect="4/5" />
          </Field>
          <Field label="Status">
            <select className="avx-input w-full px-3 py-2.5 text-sm" value={editing.item.status} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, status: e.target.value } })}>
              <option>Active Drivers</option>
              <option>Former Drivers</option>
            </select>
          </Field>
          <Field label="Stars"><TextInput type="number" value={editing.item.stars} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, stars: Number(e.target.value) } })} /></Field>
          <Field label="Leagues won (pisahkan dengan koma)"><TextInput placeholder="Contoh: FW1 SEASON 1, F1 MRC SEASON 1" value={editing.item.leaguesWon || ""} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, leaguesWon: e.target.value } })} /></Field>
          <DriverStatsEditor value={editing.item.stats} onChange={(stats) => setEditing({ ...editing, item: { ...editing.item, stats } })} />
          <ChampionGalleryEditor value={editing.item.gallery} onChange={(gallery) => setEditing({ ...editing, item: { ...editing.item, gallery } })} />
          <button onClick={() => saveChampion(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}

      {editing?.type === "homeLeague" && (
        <ModalShell
          title="Edit League Participated"
          onClose={() => setEditing(null)}
          onDelete={state.hero.leaguesParticipated.some((l) => l.id === editing.item.id) ? () => deleteHomeLeague(editing.item.id) : null}
        >
          <Field label="Image (1:1)">
            <ImageUploadField value={editing.item.image} onChange={(url) => setEditing({ ...editing, item: { ...editing.item, image: url } })} aspect="1/1" />
          </Field>
          <Field label="Title (nama liga)"><TextInput value={editing.item.title} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, title: e.target.value } })} /></Field>
          <Field label="Description"><TextArea value={editing.item.description} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, description: e.target.value } })} /></Field>
          <button onClick={() => saveHomeLeague(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}

      {editing?.type === "satelliteLeague" && (
        <ModalShell
          title="Edit Satellite League"
          onClose={() => setEditing(null)}
          onDelete={state.satellite.activeLeagues.some((l) => l.id === editing.item.id) ? () => deleteSatelliteLeague(editing.item.id) : null}
        >
          <Field label="Tag"><TextInput value={editing.item.tag} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, tag: e.target.value } })} /></Field>
          <Field label="Card title"><TextInput value={editing.item.cardTitle} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, cardTitle: e.target.value } })} /></Field>
          <Field label="Cover image">
            <ImageUploadField value={editing.item.cover} onChange={(url) => setEditing({ ...editing, item: { ...editing.item, cover: url } })} aspect="16/11" />
          </Field>
          <DetailEditorFields detail={editing.item.detail} onChange={(d) => setEditing({ ...editing, item: { ...editing.item, detail: d } })} />
          <Field label="Race Stats (Points / Wins / Podium / Pole)">
            <div className="grid grid-cols-2 gap-2">
              {["points", "wins", "podiums", "poles"].map((k) => (
                <input
                  key={k}
                  type="number"
                  placeholder={k}
                  value={editing.item.stats?.[k] || 0}
                  onChange={(e) => setEditing({ ...editing, item: { ...editing.item, stats: { ...editing.item.stats, [k]: Number(e.target.value) } } })}
                  className="avx-input w-full px-3 py-2 text-sm"
                />
              ))}
            </div>
          </Field>
          <button onClick={() => saveSatelliteLeague(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}

      {editing?.type === "satelliteDriver" && (
        <ModalShell
          title="Edit Driver (Satellite)"
          onClose={() => setEditing(null)}
          onDelete={state.satellite.drivers.some((d) => d.id === editing.item.id) ? () => deleteSatelliteDriver(editing.item.id) : null}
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
          <Field label="Leagues joined (pisahkan dengan koma)"><TextInput value={editing.item.leaguesJoined || ""} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, leaguesJoined: e.target.value } })} /></Field>
          <DriverStatsEditor value={editing.item.stats} onChange={(stats) => setEditing({ ...editing, item: { ...editing.item, stats } })} />
          <SocialLinksEditor value={editing.item.socials} onChange={(socials) => setEditing({ ...editing, item: { ...editing.item, socials } })} />
          <button onClick={() => saveSatelliteDriver(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}

      {editing?.type === "academyActivity" && (
        <ModalShell
          title="Edit Academy Activity"
          onClose={() => setEditing(null)}
          onDelete={state.academy.activities.some((a) => a.id === editing.item.id) ? () => deleteAcademyActivity(editing.item.id) : null}
        >
          <Field label="Photo (4:5)">
            <ImageUploadField value={editing.item.image} onChange={(url) => setEditing({ ...editing, item: { ...editing.item, image: url } })} aspect="4/5" />
          </Field>
          <Field label="Caption"><TextInput value={editing.item.caption} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, caption: e.target.value } })} /></Field>
          <button onClick={() => saveAcademyActivity(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}

      {editing?.type === "academyRookie" && (
        <ModalShell
          title="Edit Rookie"
          onClose={() => setEditing(null)}
          onDelete={state.academy.rookies.some((d) => d.id === editing.item.id) ? () => deleteAcademyRookie(editing.item.id) : null}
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
          <Field label="Leagues joined (pisahkan dengan koma)"><TextInput value={editing.item.leaguesJoined || ""} onChange={(e) => setEditing({ ...editing, item: { ...editing.item, leaguesJoined: e.target.value } })} /></Field>
          <DriverStatsEditor value={editing.item.stats} onChange={(stats) => setEditing({ ...editing, item: { ...editing.item, stats } })} />
          <SocialLinksEditor value={editing.item.socials} onChange={(socials) => setEditing({ ...editing, item: { ...editing.item, socials } })} />
          <button onClick={() => saveAcademyRookie(editing.item)} className="avx-btn-primary w-full py-3 font-bold uppercase text-sm mt-2">Save</button>
        </ModalShell>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  ROOT APP                                                              */
/* ---------------------------------------------------------------------- */

function SatellitePage({ data, onBack, onOpenLeague, onOpenDriver }) {
  const { t } = useLang();
  return (
    <div className="avx-root min-h-screen">
      <div className="px-6 pt-6"><BackLink onClick={onBack}>{t("backHome")}</BackLink></div>

      <div style={{ width: "100%", aspectRatio: "16/9", background: "#141414", overflow: "hidden", marginTop: 8 }}>
        {data.bannerImage ? (
          <img src={data.bannerImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
        )}
      </div>

      <div className="px-6 pt-6">
        {data.logo && <SatelliteLogo src={data.logo} alt={data.name} />}
        <p className="uppercase font-bold mt-2" style={{ color: "#4f8cff", fontSize: 12, letterSpacing: "0.15em" }}>{data.tagline}</p>
        <h1 className="font-black uppercase avx-ink mt-1" style={{ fontSize: 34 }}>{data.name}</h1>
        <p className="mt-4" style={{ color: "#3a3a3a", fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-line" }}>{data.description}</p>
        <div className="mt-5 mb-2">
          <SocialButtons socials={data.socials} variant="row" />
        </div>

        {data.activeLeagues.length > 0 && (
          <div className="mt-10">
            <Divider />
            <h2 className="font-black uppercase avx-ink mb-5" style={{ fontSize: 26 }}>{t("currentLeagueTitle")}</h2>
            <div className="flex flex-col gap-5">
              {data.activeLeagues.map((lg) => (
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
                      <p className="font-black uppercase avx-ink mt-1" style={{ fontSize: 22 }}>{lg.cardTitle}</p>
                    </div>
                    <ChevronRight size={22} color={MUTED} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {data.drivers.length > 0 && (
          <div className="mt-10 pb-8">
            <Divider />
            <h2 className="font-black uppercase avx-ink mb-5" style={{ fontSize: 26 }}>{t("theDriverTitle")}</h2>
            <DriverGrid drivers={data.drivers} onOpen={onOpenDriver} />
          </div>
        )}
      </div>
    </div>
  );
}

function AcademyPage({ data, onBack, onOpenDriver }) {
  const { t } = useLang();
  return (
    <div className="avx-root min-h-screen">
      <div className="px-6 pt-6"><BackLink onClick={onBack}>{t("backHome")}</BackLink></div>

      <div style={{ width: "100%", aspectRatio: "16/9", background: "#141414", overflow: "hidden", marginTop: 8 }}>
        {data.bannerImage ? (
          <img src={data.bannerImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
        )}
      </div>

      <div className="px-6 pt-6">
        {data.logo && <SatelliteLogo src={data.logo} alt={data.name} />}
        <p className="uppercase font-bold mt-2" style={{ color: "#4f8cff", fontSize: 12, letterSpacing: "0.15em" }}>{data.tagline}</p>
        <h1 className="font-black uppercase avx-ink mt-1" style={{ fontSize: 34 }}>{data.name}</h1>
        <p className="mt-4" style={{ color: "#3a3a3a", fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-line" }}>{data.description}</p>
        <div className="mt-5 mb-2">
          <SocialButtons socials={data.socials} variant="row" />
        </div>

        {data.activities.length > 0 && (
          <div className="mt-10">
            <Divider />
            <h2 className="font-black uppercase avx-ink mb-5" style={{ fontSize: 26 }}>{t("academyActivityTitle")}</h2>
            <div className="flex flex-col gap-6">
              {data.activities.map((a, i) => (
                <div key={i}>
                  <div style={{ aspectRatio: "4/5", background: "#141414", overflow: "hidden" }}>
                    {a.image ? (
                      <img src={a.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <div className="flex items-center justify-center h-full" style={{ color: MUTED_DARK, fontSize: 13 }}>No image</div>
                    )}
                  </div>
                  {a.caption && <p className="font-bold uppercase avx-ink mt-2" style={{ fontSize: 14 }}>{a.caption}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {data.rookies.length > 0 && (
          <div className="mt-10 pb-8">
            <Divider />
            <h2 className="font-black uppercase avx-ink mb-5" style={{ fontSize: 26 }}>{t("theRookieTitle")}</h2>
            <DriverGrid drivers={data.rookies} onOpen={onOpenDriver} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  VENTRA LA MASIA — recruitment application form                       */
/* ---------------------------------------------------------------------- */

const emptyVentraForm = () => ({
  name: "",
  experience: "",
  control: "",
  pastTeams: "",
  currentTeam: "",
  willingToLeave: "",
  stats: { race: "", wins: "", podium: "", pole: "" },
  whatsapp: "",
});

function VentraFormPage({ onBack, onSubmit }) {
  const [formLang, setFormLang] = useState("en");
  const tf = (key) => translations[key]?.[formLang] ?? translations[key]?.en ?? key;

  const [form, setForm] = useState(emptyVentraForm());
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const set = (patch) => setForm({ ...form, ...patch });
  const setStat = (key, value) => setForm({ ...form, stats: { ...form.stats, [key]: value } });

  const handleSubmit = () => {
    if (!form.name || !form.whatsapp || !form.control || !form.willingToLeave) {
      setError(tf("ventraErrorRequired"));
      return;
    }
    setError("");
    onSubmit({ ...form, id: genId(), submittedAt: Date.now() });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="avx-root min-h-screen px-6 py-6">
        <div style={{ marginTop: 60, textAlign: "center" }}>
          <h1 className="font-black uppercase avx-ink" style={{ fontSize: 28 }}>{tf("ventraSuccessTitle")}</h1>
          <p className="mt-3" style={{ color: MUTED, fontSize: 14, lineHeight: 1.6 }}>
            {tf("ventraSuccessBody")}
          </p>
          <button onClick={onBack} className="avx-btn-primary py-3 px-6 mt-6 font-bold uppercase text-sm">{tf("ventraBackHome")}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="avx-root min-h-screen px-6 py-6">
      <BackLink onClick={onBack}>Back to home</BackLink>

      <div style={{ marginTop: 24 }}>
        <div className="flex items-center justify-between">
          <Eyebrow>{tf("ventraEyebrow")}</Eyebrow>
          <div className="flex items-center" style={{ border: `1px solid ${LINE}`, borderRadius: 999, overflow: "hidden" }}>
            <button
              onClick={() => setFormLang("en")}
              className="font-bold uppercase"
              style={{ fontSize: 11, padding: "6px 12px", background: formLang === "en" ? RED : "transparent", color: formLang === "en" ? "#fff" : MUTED, border: "none" }}
            >
              EN
            </button>
            <button
              onClick={() => setFormLang("id")}
              className="font-bold uppercase"
              style={{ fontSize: 11, padding: "6px 12px", background: formLang === "id" ? RED : "transparent", color: formLang === "id" ? "#fff" : MUTED, border: "none" }}
            >
              ID
            </button>
          </div>
        </div>
        <h1 className="font-black uppercase avx-ink" style={{ fontSize: 34, lineHeight: 1 }}>Ventra La Masia</h1>
        <p className="mt-3 mb-8" style={{ color: MUTED, fontSize: 14, lineHeight: 1.6 }}>
          {tf("ventraIntro")}
        </p>
      </div>

      <Field label={tf("ventraName")}>
        <TextInput value={form.name} onChange={(e) => set({ name: e.target.value })} />
      </Field>

      <Field label={tf("ventraExperience")}>
        <TextArea value={form.experience} onChange={(e) => set({ experience: e.target.value })} placeholder={tf("ventraExperiencePh")} />
      </Field>

      <Field label={tf("ventraControl")}>
        <select className="avx-input w-full px-3 py-2.5 text-sm" value={form.control} onChange={(e) => set({ control: e.target.value })}>
          <option value="">{tf("ventraControlPick")}</option>
          <option value="Arrow">Arrow</option>
          <option value="Gyro">Gyro</option>
          <option value="Analog">Analog</option>
        </select>
      </Field>

      <Field label={tf("ventraPastTeams")}>
        <TextArea value={form.pastTeams} onChange={(e) => set({ pastTeams: e.target.value })} placeholder={tf("ventraPastTeamsPh")} />
      </Field>

      <Field label={tf("ventraCurrentTeam")}>
        <TextInput value={form.currentTeam} onChange={(e) => set({ currentTeam: e.target.value })} placeholder={tf("ventraCurrentTeamPh")} />
      </Field>

      <Field label={tf("ventraWilling")}>
        <select className="avx-input w-full px-3 py-2.5 text-sm" value={form.willingToLeave} onChange={(e) => set({ willingToLeave: e.target.value })}>
          <option value="">{tf("ventraControlPick")}</option>
          <option value="Yes">{tf("yes")}</option>
          <option value="No">{tf("no")}</option>
        </select>
      </Field>

      <Field label={tf("ventraStats")}>
        <div className="grid grid-cols-2 gap-2">
          {[
            ["race", tf("statRace")],
            ["wins", tf("statWins")],
            ["podium", tf("statPodium")],
            ["pole", tf("statPole")],
          ].map(([key, label]) => (
            <div key={key}>
              <p className="uppercase font-semibold mb-1" style={{ fontSize: 10, color: MUTED, letterSpacing: "0.08em" }}>{label}</p>
              <input
                type="number"
                value={form.stats[key]}
                onChange={(e) => setStat(key, e.target.value)}
                className="avx-input w-full px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>
      </Field>

      <Field label={tf("ventraWhatsapp")}>
        <TextInput value={form.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} placeholder="Contoh: 6281234567890" />
      </Field>

      {error && <p className="mb-4" style={{ color: RED, fontSize: 13 }}>{error}</p>}

      <button onClick={handleSubmit} className="avx-btn-primary w-full py-3.5 font-bold uppercase text-sm mt-2 mb-10">
        {tf("ventraSubmit")}
      </button>
    </div>
  );
}

export default function RevlineAVX() {
  const [state, setState] = useState(defaultState());
  const [ready, setReady] = useState(false);
  const [connError, setConnError] = useState(null);
  const [view, setView] = useState("home");
  const [detailSource, setDetailSource] = useState(null); // {type:'league', id, backTo}
  const [driverSource, setDriverSource] = useState(null); // {id, backTo}
  const [constructorsTeamKey, setConstructorsTeamKey] = useState("revline");
  const [championId, setChampionId] = useState(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const lang = "en";
  const t = (key) => translations[key]?.[lang] ?? translations[key]?.en ?? key;

  const stateRef = useRef(state);
  stateRef.current = state;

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

  const findLeague = (id, source = "main") => (source === "satellite" ? state.satellite.activeLeagues : state.activeLeagues).find((l) => l.id === id);
  const findDriver = (id, source = "main") => {
    const list = source === "satellite" ? state.satellite.drivers : source === "academy" ? state.academy.rookies : state.drivers;
    return list.find((d) => d.id === id);
  };
  const findChampion = (id) => state.hallOfChampions.championDrivers.find((c) => c.id === id);

  // ---- Shareable URL (hash) routing -------------------------------------
  // Every page has its own #/... address so it can be copied and opened
  // directly. Admin is intentionally left out of this (stays a hidden,
  // passcode-gated feature, not a bookmarkable/shareable URL).
  const hashFor = (v) => {
    if (v === "hallHub") return "#/hall";
    if (v === "constructorsPicker") return "#/hall/constructors";
    if (v === "driversChampions") return "#/hall/drivers";
    if (v === "drivers") return "#/drivers";
    if (v === "leagues") return "#/leagues";
    if (v === "satellite") return "#/satellite";
    if (v === "academy") return "#/academy";
    if (v === "ventra") return "#/ventra";
    return "#/";
  };
  const goTo = (path) => { try { window.history.pushState(null, "", path); } catch (e) {} };

  const applyHash = useCallback(() => {
    const raw = decodeURIComponent(window.location.hash.replace(/^#\/?/, ""));
    const [seg, sub, id] = raw.split("/").filter(Boolean);
    if (seg === "hall") {
      if (sub === "constructors") {
        if (id) { setConstructorsTeamKey(id); setView("constructorsTeam"); return; }
        setView("constructorsPicker");
        return;
      }
      if (sub === "drivers") { setView("driversChampions"); return; }
      if (sub === "champion" && id) { setChampionId(id); setView("championDetail"); return; }
      setView("hallHub");
      return;
    }
    if (seg === "drivers") { setView("drivers"); return; }
    if (seg === "leagues") { setView("leagues"); return; }
    if (seg === "driver" && sub) { setDriverSource({ id: sub, backTo: "home" }); setView("driver"); return; }
    if (seg === "league" && sub) { setDetailSource({ type: "league", id: sub, backTo: "leagues" }); setView("detail"); return; }
    if (seg === "satellite") { setView("satellite"); return; }
    if (seg === "academy") { setView("academy"); return; }
    if (seg === "ventra") { setView("ventra"); return; }
    setView("home");
  }, []);

  useEffect(() => {
    applyHash();
    window.addEventListener("popstate", applyHash);
    return () => window.removeEventListener("popstate", applyHash);
  }, [applyHash]);

  const goHome = () => { setView("home"); goTo("#/"); };
  const openHallHub = () => { setView("hallHub"); goTo("#/hall"); };
  const openConstructorsPicker = () => { setView("constructorsPicker"); goTo("#/hall/constructors"); };
  const openConstructorsTeam = (key) => { setConstructorsTeamKey(key); setView("constructorsTeam"); goTo(`#/hall/constructors/${key}`); };
  const openDriversChampions = () => { setView("driversChampions"); goTo("#/hall/drivers"); };
  const openChampionDetail = (id) => { setChampionId(id); setView("championDetail"); goTo(`#/hall/champion/${id}`); };
  const openLeaguesPage = () => { setView("leagues"); goTo("#/leagues"); };
  const openDriversPage = () => { setView("drivers"); goTo("#/drivers"); };
  const openLeagueDetail = (id, backTo = "leagues", source = "main") => { setDetailSource({ type: "league", id, backTo, source }); setView("detail"); goTo(`#/league/${id}`); };
  const openDriver = (id, backTo = "drivers", source = "main") => { setDriverSource({ id, backTo, source }); setView("driver"); goTo(`#/driver/${id}`); };
  const openSatellitePage = () => { setView("satellite"); goTo("#/satellite"); };
  const openAcademyPage = () => { setView("academy"); goTo("#/academy"); };
  const openVentraPage = () => { setView("ventra"); goTo("#/ventra"); };
  const submitVentraApplication = (entry) => {
    mutate({ ventraApplications: [entry, ...state.ventraApplications] });
  };

  const backFromDriver = () => {
    const to = driverSource?.backTo || "drivers";
    setView(to);
    goTo(hashFor(to));
  };
  const backFromDetail = () => {
    const to = detailSource?.backTo || "leagues";
    setView(to);
    goTo(hashFor(to));
  };

  if (connError) {
    return (
      <div className="avx-root min-h-screen flex flex-col items-center justify-center px-6 text-center gap-4">
        <GlobalStyle />
        <span className="font-black uppercase" style={{ fontSize: 16, color: RED }}>Connection Error</span>
        <p style={{ color: "#3a3a3a", fontSize: 13, maxWidth: 420, whiteSpace: "pre-line" }}>{connError}</p>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="avx-root min-h-screen flex items-center justify-center">
        <GlobalStyle />
        <span className="uppercase font-bold" style={{ fontSize: 12, letterSpacing: "0.2em", color: "#8a8a8a" }}>Loading…</span>
      </div>
    );
  }

  return (
    <LangContext.Provider value={{ lang, t }}>
    <div className="avx-root">
      <GlobalStyle />

      {view === "home" && (
        <HomePage
          state={state}
          onLogoTap={() => setShowAdminLogin(true)}
          onHall={openHallHub}
          onOpenLeaguesPage={openLeaguesPage}
          onOpenDriversPage={openDriversPage}
          onOpenSatellitePage={openSatellitePage}
          onOpenAcademyPage={openAcademyPage}
          onOpenVentraPage={openVentraPage}
        />
      )}

      {view === "hallHub" && (
        <HallHubPage
          data={state.hallOfChampions}
          onBack={goHome}
          onOpenConstructors={openConstructorsPicker}
          onOpenDrivers={openDriversChampions}
        />
      )}

      {view === "constructorsPicker" && (
        <ConstructorsPickerPage
          data={state.hallOfChampions}
          mainTeamName={state.hero.title}
          satelliteName={state.satellite.name}
          onBack={openHallHub}
          onOpenTeam={openConstructorsTeam}
        />
      )}

      {view === "constructorsTeam" && (
        <ConstructorsTeamPage
          data={state.hallOfChampions}
          teamKey={constructorsTeamKey}
          teamName={constructorsTeamKey === "zeva" ? state.satellite.name : state.hero.title}
          onBack={openConstructorsPicker}
        />
      )}

      {view === "driversChampions" && (
        <DriversChampionsPage
          champions={state.hallOfChampions.championDrivers}
          onBack={openHallHub}
          onOpenChampion={openChampionDetail}
        />
      )}

      {view === "championDetail" && (
        <ChampionDriverDetailPage champion={findChampion(championId)} onBack={openDriversChampions} />
      )}

      {view === "drivers" && (
        <DriversPage drivers={state.drivers} onBack={goHome} onOpenDriver={(id) => openDriver(id, "drivers")} />
      )}

      {view === "leagues" && (
        <LeaguesPage leagues={state.activeLeagues} onBack={goHome} onOpenLeague={(id) => openLeagueDetail(id, "leagues")} />
      )}

      {view === "satellite" && (
        <SatellitePage
          data={state.satellite}
          onBack={goHome}
          onOpenLeague={(id) => openLeagueDetail(id, "satellite", "satellite")}
          onOpenDriver={(id) => openDriver(id, "satellite", "satellite")}
        />
      )}
      {view === "academy" && (
        <AcademyPage
          data={state.academy}
          onBack={goHome}
          onOpenDriver={(id) => openDriver(id, "academy", "academy")}
        />
      )}

      {view === "ventra" && (
        <VentraFormPage onBack={goHome} onSubmit={submitVentraApplication} />
      )}

      {view === "detail" && detailSource && (
        (() => {
          const item = findLeague(detailSource.id, detailSource.source);
          if (!item) { goHome(); return null; }
          return (
            <DetailPage
              detail={item.detail}
              stats={item.stats}
              backLabel="Back to current league"
              onBack={backFromDetail}
              drivers={state.drivers}
              onOpenDriver={(id) => openDriver(id, "detail")}
            />
          );
        })()
      )}

      {view === "driver" && driverSource && (
        <DriverDetailPage driver={findDriver(driverSource.id, driverSource.source)} onBack={backFromDriver} />
      )}

      {view === "admin" && (
        <AdminPanel state={state} mutate={mutate} onExit={() => setView("home")} />
      )}

      {showAdminLogin && (
        <AdminLoginModal
          onClose={() => setShowAdminLogin(false)}
          onSuccess={() => { setShowAdminLogin(false); setView("admin"); }}
        />
      )}
    </div>
    </LangContext.Provider>
  );
}
