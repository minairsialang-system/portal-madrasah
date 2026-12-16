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
      'Mode Preview Lokal aktif (USE_MOCK_DATA = true). Ubah ke false di js/config.js untuk validasi server-side ke Supabase.'
    );
    return;
  }

  document.getElementById('proctorErrorBox')?.classList.add('hidden');
  setSubmitting(true);

  try {
    if (!CONFIG.SUPABASE_URL || CONFIG.SUPABASE_URL.includes('YOUR_PROJECT_ID') || !CONFIG.SUPABASE_ANON_KEY || CONFIG.SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')) {
      throw new Error('SUPABASE_URL dan SUPABASE_ANON_KEY belum diisi di js/config.js');
    }
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('SDK Supabase JS belum dimuat.');
    }

    const client = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
    const { data: isValid, error } = await client.rpc('verify_proctor_password', {
      input_key: key
    });
    if (error) {
      throw new Error(error.message);
    }

    if (isValid === true) {
      failedAttempts = 0;
      const targetUrl = new URL(CONFIG.PROCTOR_DASHBOARD_URL, window.location.href);
      targetUrl.searchParams.set('verified', '1');
      window.location.href = targetUrl.toString();
      return;
    }

    failedAttempts += 1;
    if (failedAttempts >= MAX_ATTEMPTS) {
      lockoutUntil = Date.now() + LOCKOUT_SECONDS * 1000;
      syncLockoutState();
    } else {
      showError(
        `Kata sandi pengawas salah. Sisa percobaan: ${MAX_ATTEMPTS - failedAttempts}x.`
      );
    }
  } catch (err) {
    showError(`Gagal terhubung ke server verifikasi Supabase: ${err?.message || 'Network error'}`);
  } finally {
    if (lockoutUntil <= Date.now()) {
      setSubmitting(false);
    }
  }
}
