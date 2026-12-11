/**
 * js/proctor-gate.js
 * Modal gerbang akses aman menuju Dashboard Pengawas Ujian Cuy.
 * Password TIDAK pernah di-hardcode di frontend; validasi dilakukan server-side via GAS.
 */

import { CONFIG } from './config.js';

const MAX_ATTEMPTS = 3;
const LOCKOUT_SECONDS = 30;

let failedAttempts = 0;
let lockoutUntil = 0;
let countdownTimer = null;

export function initProctorGate() {
  const modal = document.getElementById('proctorGateModal');
  const form = document.getElementById('proctorGateForm');
  const passwordInput = document.getElementById('proctorPasswordInput');
  const toggleBtn = document.getElementById('toggleProctorPassBtn');
  const closeBtn = document.getElementById('closeProctorModalBtn');

  if (!modal || !form || !passwordInput) return;

  document.querySelectorAll('[data-open-proctor-gate]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });

  toggleBtn?.addEventListener('click', () => {
    const isPass = passwordInput.type === 'password';
    passwordInput.type = isPass ? 'text' : 'password';
    toggleBtn.setAttribute('aria-label', isPass ? 'Sembunyikan password' : 'Tampilkan password');
  });

  form.addEventListener('submit', handleVerifySubmit);
}

function openModal() {
  const modal = document.getElementById('proctorGateModal');
  const input = document.getElementById('proctorPasswordInput');
  const errBox = document.getElementById('proctorErrorBox');
  if (!modal) return;

  errBox?.classList.add('hidden');
  if (input) {
    input.value = '';
    setTimeout(() => input.focus(), 80);
  }
  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');
  syncLockoutState();
}

function closeModal() {
  const modal = document.getElementById('proctorGateModal');
  if (!modal) return;
  modal.classList.add('hidden');
  document.body.classList.remove('modal-open');
}

function showError(message) {
  const errBox = document.getElementById('proctorErrorBox');
  const errText = document.getElementById('proctorErrorText');
  if (!errBox || !errText) return;
  errText.textContent = message;
  errBox.classList.remove('hidden');
}

function setSubmitting(isLoading) {
  const btn = document.getElementById('proctorSubmitBtn');
  const label = document.getElementById('proctorSubmitLabel');
  if (!btn || !label) return;
  btn.disabled = isLoading;
  label.textContent = isLoading ? 'Memverifikasi...' : 'Masuk Dashboard Pengawas';
}

function syncLockoutState() {
  const btn = document.getElementById('proctorSubmitBtn');
  const label = document.getElementById('proctorSubmitLabel');
  const now = Date.now();

  if (lockoutUntil > now) {
    const remaining = Math.ceil((lockoutUntil - now) / 1000);
    if (btn) btn.disabled = true;
    if (label) label.textContent = `Tunggu ${remaining} detik...`;
    showError(`Terlalu banyak percobaan gagal. Silakan coba lagi dalam ${remaining} detik.`);

    if (!countdownTimer) {
      countdownTimer = setInterval(() => {
        if (Date.now() >= lockoutUntil) {
          clearInterval(countdownTimer);
          countdownTimer = null;
          failedAttempts = 0;
          if (btn) btn.disabled = false;
          if (label) label.textContent = 'Masuk Dashboard Pengawas';
          document.getElementById('proctorErrorBox')?.classList.add('hidden');
        } else {
          syncLockoutState();
        }
      }, 1000);
    }
    return true;
  }
  return false;
}

async function handleVerifySubmit(e) {
  e.preventDefault();
  if (syncLockoutState()) return;

  const input = document.getElementById('proctorPasswordInput');
  const key = String(input?.value || '').trim();
  if (!key) {
    showError('Masukkan kata sandi pengawas terlebih dahulu.');
    return;
  }

  if (CONFIG.USE_MOCK_DATA) {
    showError(
      'Mode Preview Lokal aktif (USE_MOCK_DATA = true). Ubah ke false di js/config.js untuk validasi server-side ke Google Apps Script.'
    );
    return;
  }

  document.getElementById('proctorErrorBox')?.classList.add('hidden');
  setSubmitting(true);

  try {
    const params = new URLSearchParams({
      action: 'verify_proctor',
      key
    });
    const res = await fetch(`${CONFIG.UJIAN_API_URL}?${params.toString()}`, {
      method: 'GET'
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();

    if ((data.status === 'ok' || data.status === 'success') && data.valid === true) {
      failedAttempts = 0;
      const targetUrl = new URL(CONFIG.PROCTOR_DASHBOARD_URL, window.location.href);
      if (data.token) {
        targetUrl.searchParams.set('proctor_token', data.token);
      }
      window.location.href = targetUrl.toString();
      return;
    }

    failedAttempts += 1;
    if (failedAttempts >= MAX_ATTEMPTS) {
      lockoutUntil = Date.now() + LOCKOUT_SECONDS * 1000;
      syncLockoutState();
    } else {
      showError(
        data.message ||
          `Kata sandi pengawas salah. Sisa percobaan: ${MAX_ATTEMPTS - failedAttempts}x.`
      );
    }
  } catch (err) {
    showError(`Gagal terhubung ke server verifikasi: ${err?.message || 'Network error'}`);
  } finally {
    if (lockoutUntil <= Date.now()) {
      setSubmitting(false);
    }
  }
}
