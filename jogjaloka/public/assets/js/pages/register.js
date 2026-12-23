/**
 * Modul halaman Registrasi Pelaku UMKM.
 */
import { BASE_PATH } from '../config.js';
import { initSiteChrome, qs } from '../core/dom.js';
import { fetchSession } from '../core/session.js';
import { authService } from '../services/auth.js';
import { isEmail, isMinLength } from '../utils/validate.js';

initSiteChrome();

const form = qs('#register-form');
const nameInput = qs('#reg-name');
const emailInput = qs('#reg-email');
const phoneInput = qs('#reg-phone');
const passInput = qs('#reg-password');

const nameErr = qs('#reg-name-err');
const emailErr = qs('#reg-email-err');
const passErr = qs('#reg-password-err');
const summaryErr = qs('#reg-error');
const submitBtn = qs('#reg-submit');

function clearErrors() {
  [nameInput, emailInput, passInput].forEach((n) => n?.removeAttribute('aria-invalid'));
  [nameErr, emailErr, passErr, summaryErr].forEach((n) => {
    if (!n) return;
    n.hidden = true;
    n.textContent = '';
  });
}

function showFieldError(input, errNode, msg) {
  if (input) input.setAttribute('aria-invalid', 'true');
  if (errNode) {
    errNode.textContent = msg;
    errNode.hidden = false;
  }
}

fetchSession().then((user) => {
  if (user) {
    window.location.replace(
      user.role === 'admin_dinas'
        ? `${BASE_PATH}/dashboard/admin.html`
        : `${BASE_PATH}/dashboard/umkm.html`
    );
  }
});

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();
  const password = passInput.value;
  let valid = true;

  if (!isMinLength(name, 3)) {
    showFieldError(nameInput, nameErr, 'Nama lengkap minimal 3 karakter.');
    valid = false;
  }
  if (!isEmail(email)) {
    showFieldError(emailInput, emailErr, 'Alamat email tidak valid.');
    valid = false;
  }
  if (!isMinLength(password, 8)) {
    showFieldError(passInput, passErr, 'Kata sandi minimal 8 karakter.');
    valid = false;
  }

  if (!valid) {
    summaryErr.textContent = 'Mohon periksa kembali isian yang ditandai.';
    summaryErr.hidden = false;
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Mendaftarkan akun…';

  try {
    await authService.register({ name, email, phone, password });
    window.location.replace(`${BASE_PATH}/dashboard/umkm.html`);
  } catch (err) {
    summaryErr.textContent = err.message || 'Gagal mendaftar. Silakan coba lagi.';
    summaryErr.hidden = false;
    if (err.fields?.name) showFieldError(nameInput, nameErr, err.fields.name);
    if (err.fields?.email) showFieldError(emailInput, emailErr, err.fields.email);
    if (err.fields?.password) showFieldError(passInput, passErr, err.fields.password);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Buat Akun Pelaku UMKM';
  }
});
