/**
 * js/main.js
 * Entry point Portal Resmi & Pusat Ujian Terpadu MIN 10 Aceh Selatan.
 */

import { loadPublicFeed } from './api.js';
import {
  bindStaticConfigLinks,
  initBeritaModal,
  initGtkSearch,
  initLightbox,
  renderFeedError,
  renderPublicFeed
} from './ui.js';
import { initProctorGate } from './proctor-gate.js';

function initNavigationControls() {
  const mobileToggle = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileMenuDrawer');
  const portalDropdownBtn = document.getElementById('portalDropdownBtn');
  const portalDropdownMenu = document.getElementById('portalDropdownMenu');

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => {
      mobileDrawer.classList.toggle('hidden');
    });
    mobileDrawer.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', () => {
        mobileDrawer.classList.add('hidden');
      });
    });
  }

  if (portalDropdownBtn && portalDropdownMenu) {
    portalDropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      portalDropdownMenu.classList.toggle('hidden');
    });
    document.addEventListener('click', (e) => {
      if (!portalDropdownMenu.contains(e.target) && e.target !== portalDropdownBtn) {
        portalDropdownMenu.classList.add('hidden');
      }
    });
  }
}

async function bootstrap() {
  bindStaticConfigLinks();
  initNavigationControls();
  initGtkSearch();
  initBeritaModal();
  initLightbox();
  initProctorGate();

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  await loadPublicFeed({
    onData: (feed) => {
      renderPublicFeed(feed);
    },
    onError: (err) => {
      console.error('[Portal MIN 10] Gagal memuat feed:', err);
      renderFeedError(err);
    }
  });
}

document.addEventListener('DOMContentLoaded', bootstrap);
