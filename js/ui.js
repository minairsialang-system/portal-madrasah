/**
 * js/ui.js
 * Render dinamis profil madrasah, statistik live, filter & grid berita humas,
 * modal baca berita + lightbox galeri foto, serta direktori GTK publik.
 */

import { CONFIG } from './config.js';

const FALLBACK_IMAGE_SVG =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
      <rect width="800" height="450" fill="#ecfdf5"/>
      <circle cx="400" cy="195" r="44" fill="#a7f3d0"/>
      <path d="M384 205l12-14 10 11 14-18 16 21h-52z" fill="#047857"/>
      <text x="400" y="275" font-family="sans-serif" font-size="18" font-weight="bold" fill="#065f46" text-anchor="middle">Dokumentasi MIN 10 Aceh Selatan</text>
    </svg>`
  );

let currentFeed = null;
let activeCategory = 'Semua';
let gtkSearchQuery = '';
let currentGallery = [];
let currentGalleryIndex = 0;

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTanggalIndo(isoDate) {
  if (!isoDate) return '-';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return escapeHtml(isoDate);
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

export function bindStaticConfigLinks() {
  const apkBtn = document.getElementById('apkDownloadBtn');
  if (apkBtn) apkBtn.href = CONFIG.APK_DOWNLOAD_URL;

  const versionEl = document.getElementById('apkVersionBadge');
  if (versionEl) versionEl.textContent = CONFIG.APK_VERSION;

  const sizeEl = document.getElementById('apkSizeBadge');
  if (sizeEl) sizeEl.textContent = CONFIG.APK_SIZE;

  const pkgEl = document.getElementById('apkPackageId');
  if (pkgEl) pkgEl.textContent = CONFIG.APK_PACKAGE_ID;

  document.querySelectorAll('[data-ruang-link]').forEach((el) => {
    el.setAttribute('href', CONFIG.RUANG_APP_URL);
  });

  const regSeparator = CONFIG.RUANG_APP_URL.includes('?') ? '&' : '?';
  document.querySelectorAll('[data-ruang-register-link]').forEach((el) => {
    el.setAttribute('href', `${CONFIG.RUANG_APP_URL}${regSeparator}register=1`);
  });

  const mockNotice = document.getElementById('mockModeBadge');
  if (mockNotice) {
    mockNotice.classList.toggle('hidden', !CONFIG.USE_MOCK_DATA);
  }

  applyPortalLogos(null);
}

function applyPortalLogos(profil) {
  const manualLogo = String(CONFIG.KEMENAG_LOGO_URL || '').trim();
  const feedLogo = String(profil?.logo_kemenag_url || profil?.logo_madrasah_url || '').trim();
  const resolvedLogoUrl = manualLogo || feedLogo;

  const favicon = document.getElementById('portalFavicon');
  if (favicon && resolvedLogoUrl) {
    favicon.setAttribute('href', resolvedLogoUrl);
  }

  document.querySelectorAll('[data-kemenag-logo]').forEach((img) => {
    const fallbackEl = img.nextElementSibling;
    if (!resolvedLogoUrl) {
      img.classList.add('hidden');
      img.removeAttribute('src');
      if (fallbackEl) fallbackEl.classList.remove('hidden');
      return;
    }

    img.onload = () => {
      img.classList.remove('hidden');
      if (fallbackEl) fallbackEl.classList.add('hidden');
    };
    img.onerror = () => {
      img.classList.add('hidden');
      if (fallbackEl) fallbackEl.classList.remove('hidden');
    };
    img.setAttribute('src', resolvedLogoUrl);
  });
}

export function renderPublicFeed(feed) {
  currentFeed = feed;
  renderProfilAndStats(feed);
  renderCategoryFilters(feed.berita_humas);
  renderBeritaGrid(feed.berita_humas);
  renderGtkDirectory(feed.gtk_publik);
  refreshIcons();
}

export function renderFeedError(error) {
  const newsGrid = document.getElementById('beritaGrid');
  if (newsGrid) {
    newsGrid.innerHTML = `
      <div class="col-span-full rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-900">
        <p class="font-semibold">Gagal memuat feed publik dari server RUANG.</p>
        <p class="mt-1 text-sm text-amber-700">${escapeHtml(error?.message || 'Periksa koneksi atau URL Google Apps Script.')}</p>
      </div>
    `;
  }
  const gtkGrid = document.getElementById('gtkGrid');
  if (gtkGrid) {
    gtkGrid.innerHTML = `
      <div class="col-span-full rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-600">
        Data GTK belum dapat dimuat saat ini.
      </div>
    `;
  }
}

function renderProfilAndStats(feed) {
  const { profil, statistik } = feed;

  document.querySelectorAll('[data-madrasah-name]').forEach((el) => {
    el.textContent = profil.nama_madrasah;
  });
  document.querySelectorAll('[data-madrasah-address]').forEach((el) => {
    el.textContent = profil.alamat;
  });
  document.querySelectorAll('[data-tahun-pelajaran]').forEach((el) => {
    el.textContent = profil.tahun_pelajaran;
  });

  const nsmEl = document.getElementById('profilNsm');
  if (nsmEl) nsmEl.textContent = profil.nsm || '-';
  const npsnEl = document.getElementById('profilNpsn');
  if (npsnEl) npsnEl.textContent = profil.npsn || '-';

  applyPortalLogos(profil);

  const statMap = {
    statTotalGtk: statistik.total_gtk,
    statTotalRombel: statistik.total_rombel,
    statTotalSiswa: statistik.total_siswa,
    statTotalKegiatan: statistik.total_kegiatan
  };
  Object.entries(statMap).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = Number(val || 0).toLocaleString('id-ID');
  });
}

function renderCategoryFilters(beritaList) {
  const container = document.getElementById('beritaFilters');
  if (!container) return;

  const categories = ['Semua'];
  beritaList.forEach((item) => {
    const cat = (item.kategori || '').trim();
    if (cat && !categories.includes(cat)) {
      categories.push(cat);
    }
  });

  if (!categories.includes(activeCategory)) {
    activeCategory = 'Semua';
  }

  container.innerHTML = categories
    .map((cat) => {
      const isActive = cat === activeCategory;
      const cls = isActive
        ? 'bg-emerald-700 text-white shadow-sm shadow-emerald-700/20 border-emerald-700'
        : 'bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 border-slate-200';
      return `
        <button
          type="button"
          data-category="${escapeHtml(cat)}"
          class="filter-cat-btn px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition cursor-pointer ${cls}">
          ${escapeHtml(cat)}
        </button>
      `;
    })
    .join('');

  container.querySelectorAll('.filter-cat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-category') || 'Semua';
      renderCategoryFilters(currentFeed?.berita_humas || []);
      renderBeritaGrid(currentFeed?.berita_humas || []);
    });
  });
}

function renderBeritaGrid(beritaList) {
  const grid = document.getElementById('beritaGrid');
  if (!grid) return;

  const filtered =
    activeCategory === 'Semua'
      ? beritaList
      : beritaList.filter((item) => item.kategori === activeCategory);

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
        Belum ada berita atau pengumuman untuk kategori <strong>${escapeHtml(activeCategory)}</strong>.
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const posterSrc = item.poster_url || FALLBACK_IMAGE_SVG;
      const snippet = item.narasi_berita.replace(/\s+/g, ' ').trim();
      const galleryCount = item.galeri_foto?.length || 0;

      return `
        <article class="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-lg hover:border-emerald-200 transition-all duration-300 flex flex-col animate-fade-in-up">
          <div class="relative aspect-[16/9] bg-emerald-50 overflow-hidden">
            <img
              src="${escapeHtml(posterSrc)}"
              alt="${escapeHtml(item.judul)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${FALLBACK_IMAGE_SVG}';"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <span class="absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-800/90 text-white backdrop-blur-sm shadow-sm">
              ${escapeHtml(item.kategori)}
            </span>
            ${
              galleryCount > 0
                ? `<span class="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900/75 text-white backdrop-blur-sm">
                    <i data-lucide="images" class="w-3.5 h-3.5"></i> ${galleryCount} Foto
                  </span>`
                : ''
            }
          </div>

          <div class="p-5 flex-1 flex flex-col">
            <div class="flex items-center gap-2 text-xs text-slate-500 mb-2">
              <i data-lucide="calendar" class="w-3.5 h-3.5 text-emerald-700"></i>
              <span>${formatTanggalIndo(item.tanggal)}</span>
            </div>
            <h3 class="text-base sm:text-lg font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
              ${escapeHtml(item.judul)}
            </h3>
            <p class="mt-2.5 text-sm text-slate-600 line-clamp-3 leading-relaxed flex-1">
              ${escapeHtml(snippet)}
            </p>
            <div class="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span class="text-xs text-slate-500 truncate max-w-[60%]">
                ${escapeHtml(item.tempat)}
              </span>
              <button
                type="button"
                data-read-id="${escapeHtml(item.id_kegiatan)}"
                class="read-news-btn inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer">
                Baca Selengkapnya
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.read-news-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-read-id');
      const found = (currentFeed?.berita_humas || []).find((b) => b.id_kegiatan === id);
      if (found) openBeritaModal(found);
    });
  });

  refreshIcons();
}

export function initGtkSearch() {
  const input = document.getElementById('gtkSearchInput');
  if (!input) return;
  input.addEventListener('input', (e) => {
    gtkSearchQuery = String(e.target.value || '').trim().toLowerCase();
    if (currentFeed) {
      renderGtkDirectory(currentFeed.gtk_publik);
      refreshIcons();
    }
  });
}

function getGtkHierarchyRank(jabatan) {
  const j = String(jabatan || '').trim().toLowerCase();
  if (j === 'kamad' || j.includes('kepala madrasah')) return 1;
  if (j === 'wakamad' || j.includes('wakil kepala')) return 2;
  if (
    j.includes('kaur') ||
    j.includes('koordinator') ||
    j.includes('kepala tata usaha')
  ) {
    return 3;
  }
  if (j.includes('guru kelas') || j.includes('wali kelas')) return 4;
  if (j.includes('guru')) return 5;
  if (j.includes('operator')) return 6;
  return 7;
}

function extractClassOrder(jabatan) {
  const txt = String(jabatan || '').toUpperCase();
  const romanMap = { VI: 6, V: 5, IV: 4, III: 3, II: 2, I: 1 };
  const mRoman = txt.match(/\b(VI|IV|V|III|II|I)\b/);
  if (mRoman && romanMap[mRoman[1]]) return romanMap[mRoman[1]];
  const mNum = txt.match(/\b([1-6])\b/);
  if (mNum) return Number(mNum[1]);
  return 99;
}

function renderGtkDirectory(gtkList) {
  const grid = document.getElementById('gtkGrid');
  const countEl = document.getElementById('gtkVisibleCount');
  if (!grid) return;

  const sorted = [...gtkList].sort((a, b) => {
    const rankA = getGtkHierarchyRank(a.jabatan);
    const rankB = getGtkHierarchyRank(b.jabatan);
    if (rankA !== rankB) return rankA - rankB;
    if (rankA === 4) {
      const clsA = extractClassOrder(a.jabatan);
      const clsB = extractClassOrder(b.jabatan);
      if (clsA !== clsB) return clsA - clsB;
    }
    return a.nama.localeCompare(b.nama, 'id');
  });

  const filtered = sorted.filter((item) => {
    if (!gtkSearchQuery) return true;
    return (
      item.nama.toLowerCase().includes(gtkSearchQuery) ||
      item.jabatan.toLowerCase().includes(gtkSearchQuery)
    );
  });

  if (countEl) {
    countEl.textContent = `${filtered.length} dari ${gtkList.length} GTK`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        Tidak ditemukan GTK dengan kata kunci "<strong>${escapeHtml(gtkSearchQuery)}</strong>".
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const isKamad = getGtkHierarchyRank(item.jabatan) === 1;
      const initials = item.nama
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() || '')
        .join('');

      const avatarClass = isKamad
        ? 'bg-amber-100 border-amber-300 text-amber-900'
        : 'bg-emerald-50 border-emerald-200/70 text-emerald-800';

      const avatarHtml = item.foto_url
        ? `<img
            src="${escapeHtml(item.foto_url)}"
            alt="${escapeHtml(item.nama)}"
            loading="lazy"
            onerror="this.style.display='none';this.nextElementSibling.style.display='flex';"
            class="w-12 h-12 rounded-full object-cover border ${isKamad ? 'border-amber-400 ring-2 ring-amber-200' : 'border-emerald-200'} shrink-0"
          />
          <div style="display:none" class="w-12 h-12 rounded-full border ${avatarClass} font-bold text-sm items-center justify-center shrink-0">
            ${escapeHtml(initials || 'G')}
          </div>`
        : `<div class="w-12 h-12 rounded-full border ${avatarClass} font-bold text-sm flex items-center justify-center shrink-0">
            ${escapeHtml(initials || 'G')}
          </div>`;

      return `
        <div class="bg-white rounded-2xl border ${isKamad ? 'border-amber-300/90 ring-1 ring-amber-200/60 bg-gradient-to-br from-white to-amber-50/40' : 'border-slate-200/90 hover:border-emerald-300'} p-4 flex items-center gap-3.5 hover:shadow-sm transition">
          ${avatarHtml}
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5">
              <h4 class="font-semibold text-slate-900 text-sm truncate" title="${escapeHtml(item.nama)}">
                ${escapeHtml(item.nama)}
              </h4>
              ${
                isKamad
                  ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">Pimpinan</span>`
                  : ''
              }
            </div>
            <p class="text-xs ${isKamad ? 'text-amber-800 font-semibold' : 'text-emerald-700 font-medium'} truncate mt-0.5" title="${escapeHtml(item.jabatan)}">
              ${escapeHtml(item.jabatan)}
            </p>
          </div>
        </div>
      `;
    })
    .join('');
}

/* ==========================================================================
   MODAL BACA BERITA & LIGHTBOX GALERI
   ========================================================================== */

export function initBeritaModal() {
  const modal = document.getElementById('beritaModal');
  const closeBtn = document.getElementById('closeBeritaModalBtn');
  if (!modal || !closeBtn) return;

  const close = () => {
    modal.classList.add('hidden');
    document.body.classList.remove('modal-open');
  };

  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      close();
    }
  });
}

function openBeritaModal(item) {
  const modal = document.getElementById('beritaModal');
  if (!modal) return;

  document.getElementById('modalBeritaKategori').textContent = item.kategori;
  document.getElementById('modalBeritaJudul').textContent = item.judul;
  document.getElementById('modalBeritaTanggal').textContent = formatTanggalIndo(item.tanggal);
  document.getElementById('modalBeritaTempat').textContent = item.tempat || 'MIN 10 Aceh Selatan';

  const poster = document.getElementById('modalBeritaPoster');
  poster.src = item.poster_url || FALLBACK_IMAGE_SVG;
  poster.onerror = () => {
    poster.src = FALLBACK_IMAGE_SVG;
  };

  const narasiEl = document.getElementById('modalBeritaNarasi');
  const paragraphs = item.narasi_berita
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  narasiEl.innerHTML =
    paragraphs.length > 0
      ? paragraphs.map((p) => `<p class="leading-relaxed text-slate-700">${escapeHtml(p)}</p>`).join('')
      : '<p class="text-slate-500 italic">Tidak ada ringkasan narasi.</p>';

  const galeriWrap = document.getElementById('modalBeritaGaleriWrap');
  const galeriGrid = document.getElementById('modalBeritaGaleri');
  const photos = item.galeri_foto || [];

  if (photos.length > 0) {
    galeriWrap.classList.remove('hidden');
    galeriGrid.innerHTML = photos
      .map(
        (src, idx) => `
        <button
          type="button"
          data-photo-idx="${idx}"
          class="gallery-thumb group relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-600">
          <img
            src="${escapeHtml(src)}"
            alt="Dokumentasi ${idx + 1}"
            onerror="this.onerror=null;this.src='${FALLBACK_IMAGE_SVG}';"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span class="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition flex items-center justify-center">
            <i data-lucide="zoom-in" class="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition"></i>
          </span>
        </button>
      `
      )
      .join('');

    galeriGrid.querySelectorAll('.gallery-thumb').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-photo-idx')) || 0;
        openLightbox(photos, idx);
      });
    });
  } else {
    galeriWrap.classList.add('hidden');
    galeriGrid.innerHTML = '';
  }

  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  refreshIcons();
}

export function initLightbox() {
  const lb = document.getElementById('lightboxModal');
  if (!lb) return;

  const close = () => lb.classList.add('hidden');
  document.getElementById('lightboxCloseBtn')?.addEventListener('click', close);
  document.getElementById('lightboxPrevBtn')?.addEventListener('click', () => stepLightbox(-1));
  document.getElementById('lightboxNextBtn')?.addEventListener('click', () => stepLightbox(1));

  lb.addEventListener('click', (e) => {
    if (e.target === lb) close();
  });
  document.addEventListener('keydown', (e) => {
    if (lb.classList.contains('hidden')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });
}

function openLightbox(photos, index) {
  currentGallery = photos;
  currentGalleryIndex = index;
  updateLightboxImage();
  document.getElementById('lightboxModal')?.classList.remove('hidden');
}

function stepLightbox(delta) {
  if (currentGallery.length === 0) return;
  currentGalleryIndex = (currentGalleryIndex + delta + currentGallery.length) % currentGallery.length;
  updateLightboxImage();
}

function updateLightboxImage() {
  const img = document.getElementById('lightboxImg');
  const counter = document.getElementById('lightboxCounter');
  if (img) {
    img.src = currentGallery[currentGalleryIndex] || FALLBACK_IMAGE_SVG;
    img.onerror = () => {
      img.src = FALLBACK_IMAGE_SVG;
    };
  }
  if (counter) {
    counter.textContent = `${currentGalleryIndex + 1} / ${currentGallery.length}`;
  }
}
