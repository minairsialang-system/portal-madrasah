/**
 * js/config.js
 * Pusat konfigurasi Portal Resmi & Pusat Ujian Terpadu MIN 10 Aceh Selatan.
 */

export const CONFIG = {
  // Endpoint Google Apps Script (RUANG) untuk feed publik
  RUANG_API_URL:
    'https://script.google.com/macros/s/AKfycbwddIyRdM2Xxj4z5B1prSsWLGn6kQH4FAcghahm82F6RDfpVht2nmledcmMNQCxc1s/exec',

  // Endpoint Google Apps Script (Ujian Cuy) untuk validasi pengawas
  UJIAN_API_URL:
    'https://script.google.com/macros/s/AKfycbzEkDQ-m4GLOK9Z7SlG4YHtcrsJNz7C5Z-1V2Cm_3Ut2DmXCsFWJdrkvXalcyydEP7FnA/exec',

  // URL Unduhan APK Ujian Cuy (ganti dengan URL GitHub Releases / Google Drive direct download)
  APK_DOWNLOAD_URL:
    'https://github.com/minairsialang-system/rilis-ujian-cuy/releases/download/v1.0/Ujian-Cuy.apk',

	APK_VERSION: "V1.0",
	APK_SIZE: "3.59 MB",
	APK_PACKAGE_ID: 'id.sch.ujiancuy.cbt',

  // Override manual URL Logo Resmi Kementerian Agama RI (kosongkan "" agar otomatis ambil dari API RUANG)
  KEMENAG_LOGO_URL: '',

  // Tautan Aplikasi Internal (ganti dengan URL Netlify masing-masing saat produksi)
  RUANG_APP_URL: 'https://ruangmin10.vercel.app',
  PROCTOR_DASHBOARD_URL: 'https://pengawasujian-taupe.vercel.app',

  // Mode Preview Lokal:
  // true  = gunakan data dummy realistis dari js/mock-data.js (tanpa perlu GAS live)
  // false = tarik data langsung dari RUANG_API_URL & validasi pengawas via UJIAN_API_URL
  USE_MOCK_DATA: false,

  // Cache localStorage (15 menit)
  CACHE_KEY_FEED: 'portal_min10_public_feed_v1',
  CACHE_TTL_MS: 15 * 60 * 1000
};
