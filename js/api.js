/**
 * js/api.js
 * Fetcher HTTP GET untuk Google Apps Script dengan localStorage cache (TTL 15 menit)
 * dan pola stale-while-revalidate.
 */

import { CONFIG } from './config.js';
import { MOCK_PUBLIC_FEED } from './mock-data.js';

/**
 * Mengubah URL Google Drive (/file/d/ID/view atau ?id=ID) menjadi direct image URL
 * agar dapat dirender langsung di tag <img>.
 */
export function normalizeDriveImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:image/') || trimmed.includes('lh3.googleusercontent.com/d/')) {
    return trimmed;
  }
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) {
    return `https://lh3.googleusercontent.com/d/${fileMatch[1]}`;
  }
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idMatch && idMatch[1] && trimmed.includes('drive.google.com')) {
    return `https://lh3.googleusercontent.com/d/${idMatch[1]}`;
  }
  return trimmed;
}

function normalizeFeedPayload(raw) {
  const data = raw || {};
  const berita = Array.isArray(data.berita_humas) ? data.berita_humas : [];
  return {
    status: data.status || 'success',
    profil: {
      nama_madrasah: data.profil?.nama_madrasah || 'MIN 10 Aceh Selatan',
      nsm: data.profil?.nsm || '111111010010',
      npsn: data.profil?.npsn || '60703010',
      alamat:
        data.profil?.alamat || 'Jl. Perdagangan No.56, Air Sialang Hilir, Aceh Selatan',
      tahun_pelajaran: data.profil?.tahun_pelajaran || '2026/2027',
      logo_kemenag_url: normalizeDriveImageUrl(data.profil?.logo_kemenag_url || ''),
      logo_madrasah_url: normalizeDriveImageUrl(data.profil?.logo_madrasah_url || '')
    },
    statistik: {
      total_gtk: Number(data.statistik?.total_gtk) || 0,
      total_rombel: Number(data.statistik?.total_rombel) || 0,
      total_siswa: Number(data.statistik?.total_siswa) || 0,
      total_kegiatan: Number(data.statistik?.total_kegiatan) || berita.length
    },
    gtk_publik: Array.isArray(data.gtk_publik)
      ? data.gtk_publik.map((g) => ({
          nama: String(g.nama || '').trim(),
          jabatan: String(g.jabatan || '-').trim(),
          foto_url: normalizeDriveImageUrl(g.foto_url || '')
        }))
      : [],
    berita_humas: berita.map((b) => ({
      id_kegiatan: String(b.id_kegiatan || ''),
      judul: String(b.judul || 'Kegiatan Madrasah'),
      tanggal: String(b.tanggal || ''),
      tempat: String(b.tempat || 'MIN 10 Aceh Selatan'),
      kategori: String(b.kategori || 'Umum'),
      narasi_berita: String(b.narasi_berita || ''),
      poster_url: normalizeDriveImageUrl(b.poster_url || ''),
      galeri_foto: Array.isArray(b.galeri_foto)
        ? b.galeri_foto.map(normalizeDriveImageUrl).filter(Boolean)
        : []
    }))
  };
}

function readLocalCache() {
  try {
    const raw = localStorage.getItem(CONFIG.CACHE_KEY_FEED);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.data || !parsed.timestamp) return null;
    const isFresh = Date.now() - parsed.timestamp < CONFIG.CACHE_TTL_MS;
    return { data: parsed.data, isFresh };
  } catch {
    return null;
  }
}

function writeLocalCache(data) {
  try {
    localStorage.setItem(
      CONFIG.CACHE_KEY_FEED,
      JSON.stringify({ timestamp: Date.now(), data })
    );
  } catch {
    // Abaikan jika kuota localStorage penuh
  }
}

let supabaseClient = null;
function getPortalSupabase() {
  if (!CONFIG.SUPABASE_URL || CONFIG.SUPABASE_URL.includes('YOUR_PROJECT_ID') || !CONFIG.SUPABASE_ANON_KEY || CONFIG.SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')) {
    throw new Error('SUPABASE_URL dan SUPABASE_ANON_KEY belum diisi di js/config.js');
  }
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    throw new Error('SDK Supabase JS belum dimuat.');
  }
  if (!supabaseClient) {
    supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  }
  return supabaseClient;
}

async function fetchLivePublicFeed() {
  const client = getPortalSupabase();
  const { data, error } = await client.rpc('get_public_feed');
  if (error) {
    throw new Error(`Supabase RPC error: ${error.message}`);
  }
  if (!data || data.status !== 'success') {
    throw new Error(data?.message || 'Respons RPC get_public_feed tidak valid');
  }
  return normalizeFeedPayload(data);
}

/**
 * Mengambil public feed dengan pola Stale-While-Revalidate:
 * 1. Jika USE_MOCK_DATA = true, langsung kembalikan MOCK_PUBLIC_FEED.
 * 2. Jika ada cache di localStorage, panggil onData(cached) seketika.
 * 3. Jika cache stale atau kosong, fetch live di background dan panggil onData(fresh).
 */
export async function loadPublicFeed({ onData, onError, forceRefresh = false } = {}) {
  if (CONFIG.USE_MOCK_DATA) {
    const mockNormalized = normalizeFeedPayload(MOCK_PUBLIC_FEED);
    if (typeof onData === 'function') {
      onData(mockNormalized, { source: 'mock' });
    }
    return mockNormalized;
  }

  const cached = !forceRefresh ? readLocalCache() : null;
  if (cached && typeof onData === 'function') {
    onData(cached.data, { source: cached.isFresh ? 'cache-fresh' : 'cache-stale' });
  }

  // Tetap revalidate di background jika belum fresh atau dipaksa refresh
  if (!cached || !cached.isFresh || forceRefresh) {
    try {
      const fresh = await fetchLivePublicFeed();
      writeLocalCache(fresh);
      if (typeof onData === 'function') {
        onData(fresh, { source: 'live' });
      }
      return fresh;
    } catch (err) {
      if (!cached && typeof onError === 'function') {
        onError(err);
      }
      return cached ? cached.data : null;
    }
  }

  return cached.data;
}
