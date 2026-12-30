/**
 * Modul halaman Masuk (pelaku UMKM & admin dinas).
 */
import { BASE_PATH } from '../config.js';
import { initSiteChrome, qs } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { fetchSession } from '../core/session.js';
import { authService } from '../services/auth.js';
import { isEmail, isRequired } from '../utils/validate.js';

initSiteChrome();

const form = qs('#login-form');
const emailInput = qs('#login-email');
const passInput = qs('#login-password');
const emailErr = qs('#login-email-err');
const passErr = qs('#login-password-err');
const summaryErr = qs('#login-error');
const submitBtn = qs('#login-submit');

function redirectByRole(user) {
  const params = new URLSearchParams(window.location.search);
  const next = params.get('next');
  if (next && next.startsWith(BASE_PATH)) {
    window.location.replace(next);
    return;
  }
  const dest = user.role === 'admin_dinas'
    ? `${BASE_PATH}/dashboard/admin.html`
    : `${BASE_PATH}/dashboard/umkm.html`;
  window.location.replace(dest);
}

function clearErrors() {
  [emailInput, passInput].forEach((n) => n?.removeAttribute('aria-invalid'));
  [emailErr, passErr, summaryErr].forEach((n) => {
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
  if (user) redirectByRole(user);
});

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors();

  const email = emailInput.value.trim();
  const password = passInput.value;
  let valid = true;

  if (!isEmail(email)) {
    showFieldError(emailInput, emailErr, t('auth.regErrEmail'));
    valid = false;
  }
  if (!isRequired(password)) {
    showFieldError(passInput, passErr, t('auth.loginErrRequired'));
    valid = false;
  }
  if (!valid) {
    summaryErr.textContent = t('auth.loginErrFailed');
    summaryErr.hidden = false;
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = t('auth.loginLoading');

  try {
    const user = await authService.login({ email, password });
    redirectByRole(user);
  } catch (err) {
    summaryErr.textContent = err.message || t('auth.loginErrFailed');
    summaryErr.hidden = false;
    if (err.fields?.email) showFieldError(emailInput, emailErr, err.fields.email);
    if (err.fields?.password) showFieldError(passInput, passErr, err.fields.password);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = t('auth.loginBtn');
  }
});
