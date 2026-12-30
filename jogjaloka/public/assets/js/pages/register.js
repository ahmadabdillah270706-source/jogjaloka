/**
 * Modul halaman Registrasi Pelaku UMKM.
 */
import { BASE_PATH } from '../config.js';
import { initSiteChrome, qs } from '../core/dom.js';
import { t } from '../core/i18n.js';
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
    showFieldError(nameInput, nameErr, t('auth.regErrName'));
    valid = false;
  }
  if (!isEmail(email)) {
    showFieldError(emailInput, emailErr, t('auth.regErrEmail'));
    valid = false;
  }
  if (!isMinLength(password, 8)) {
    showFieldError(passInput, passErr, t('auth.regErrPass'));
    valid = false;
  }

  if (!valid) {
    summaryErr.textContent = t('auth.regErrFailed');
    summaryErr.hidden = false;
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = t('auth.regLoading');

  try {
    await authService.register({ name, email, phone, password });
    window.location.replace(`${BASE_PATH}/dashboard/umkm.html`);
  } catch (err) {
    summaryErr.textContent = err.message || t('auth.regErrFailed');
    summaryErr.hidden = false;
    if (err.fields?.name) showFieldError(nameInput, nameErr, err.fields.name);
    if (err.fields?.email) showFieldError(emailInput, emailErr, err.fields.email);
    if (err.fields?.password) showFieldError(passInput, passErr, err.fields.password);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = t('auth.regBtn');
  }
});
