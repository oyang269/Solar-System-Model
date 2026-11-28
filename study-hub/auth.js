'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const mode = document.body.dataset.authMode;
  const signup = mode === 'signup';
  const destination = dashboardPage(new URLSearchParams(location.search).get('next') || '').hash;
  const dashboard = dashboardPage(destination);
  const credentials = $('credentials');
  const verification = $('verification');
  const status = $('auth-status');
  const username = $('username');
  const password = $('password');
  const input = $('mfa-input');
  let challenge = null;
  let busy = false;

  function registeredAccounts() {
    return Object.assign(Object.create(null), read(accountKey, {}));
  }
  function returnIfSignedIn() {
    if (!Object.hasOwn(registeredAccounts(), read(sessionKey, null))) return false;
    location.replace(dashboard);
    return true;
  }
  if (returnIfSignedIn()) return;

  const theme = read('nexora.theme', 'daylight');
  if (['daylight', 'nebula', 'midnight', 'aurora', 'library', 'slate'].includes(theme)) {
    document.documentElement.dataset.theme = theme;
  }
  for (const link of document.querySelectorAll('.auth-header a')) link.href = dashboardPage();
  $('auth-switch-link').href = accountPage(signup ? 'login' : 'signup', destination);

  function validName(name) { return /^[a-zA-Z0-9_]{3,24}$/.test(name); }
  function checkUsername() {
    const label = $('username-status');
    label.textContent = '';
    label.removeAttribute('data-state');
    const name = username.value.trim();
    if (!signup || !name) return;
    const valid = validName(name);
    const taken = valid && Object.hasOwn(registeredAccounts(), name.toLowerCase());
    label.dataset.state = valid && !taken ? 'success' : 'error';
    label.textContent = !valid ? 'Use 3–24 letters, digits or underscores.'
      : taken ? 'That username is already taken.' : 'Username available';
  }

  function showCredentials(focus = false) {
    challenge = null;
    credentials.hidden = false;
    verification.hidden = true;
    $('auth-switch').hidden = false;
    $('auth-title').textContent = signup ? 'Create your account' : 'Log in';
    $('auth-intro').textContent = signup
      ? 'Set up your study space and start exploring.' : 'Pick up where you left off.';
    $('mfa-display').textContent = '';
    input.value = '';
    status.textContent = '';
    checkUsername();
    if (focus) username.focus();
  }

  function hex(bytes) {
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  }
  async function digest(value, salt) {
    // Preserve the password format already used by Nexora demo accounts.
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(value), 'PBKDF2', false, ['deriveBits']);
    const result = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 150000 }, key, 256
    );
    return hex(new Uint8Array(result));
  }

  username.addEventListener('input', checkUsername);
  credentials.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const name = username.value.trim();
    const key = name.toLowerCase();
    const existing = registeredAccounts()[key];
    status.textContent = '';
    if (!validName(name) || (signup && existing)) {
      status.textContent = signup ? 'Choose a valid, available username.' : 'Username or password is incorrect.';
      return;
    }
    if (!signup && !existing) {
      status.textContent = 'Username or password is incorrect.';
      return;
    }
    busy = $('auth-submit').disabled = true;
    try {
      const salt = existing?.salt || hex(crypto.getRandomValues(new Uint8Array(16)));
      const hash = await digest(password.value, salt);
      if (!signup && hash !== existing.hash) {
        status.textContent = 'Username or password is incorrect.';
        return;
      }
      const seed = crypto.getRandomValues(new Uint32Array(1))[0];
      const code = String(100000 + seed % 900000);
      challenge = { key, name, salt, hash, code, expires: Date.now() + 300000, attempts: 0 };
      $('mfa-display').textContent = code;
      $('auth-title').textContent = 'Verify your account';
      $('auth-intro').textContent = 'Enter the six-digit demo code shown below.';
      credentials.hidden = true;
      $('auth-switch').hidden = true;
      verification.hidden = false;
      input.focus();
    } catch {
      status.textContent = 'Password verification is unavailable. Open Nexora over HTTPS or localhost.';
    } finally {
      password.value = '';
      busy = $('auth-submit').disabled = false;
    }
  });

  verification.addEventListener('submit', async event => {
    event.preventDefault();
    if (!challenge || busy) return;
    if (Date.now() >= challenge.expires) {
      showCredentials(true);
      status.textContent = 'The code expired. Enter your credentials again.';
      return;
    }
    if (input.value !== challenge.code) {
      challenge.attempts++;
      if (challenge.attempts >= 5) {
        showCredentials(true);
        status.textContent = 'Too many incorrect codes. Enter your credentials again.';
      } else status.textContent = 'That code did not match. Try the displayed demo code.';
      return;
    }

    const pending = challenge;
    const finish = () => {
      if (challenge !== pending) return;
      const { key, name, salt, hash } = pending;
      const accounts = registeredAccounts();
      if (signup ? Object.hasOwn(accounts, key) : accounts[key]?.hash !== hash) {
        showCredentials(true);
        status.textContent = signup ? 'That username was just taken. Try another.' : 'Please enter your credentials again.';
        return;
      }
      if (signup) {
        const profile = makeProfile();
        if (!Object.keys(accounts).length) {
          profile.tasks = read('study-hub.tasks', []);
          profile.timer = read('study-hub.timer', freshTimer());
        }
        accounts[key] = { name, salt, hash, profile };
        localStorage.setItem(accountKey, JSON.stringify(accounts));
      }
      localStorage.setItem(sessionKey, JSON.stringify(key));
      challenge = null;
      $('mfa-display').textContent = '';
      input.value = '';
      location.replace(dashboard);
    };

    busy = $('verify-submit').disabled = true;
    try {
      if (navigator.locks) await navigator.locks.request('nexora-demo-auth', finish);
      else finish();
    } catch {
      status.textContent = 'Nexora couldn’t save your session. Check your browser storage settings and try again.';
    } finally {
      busy = $('verify-submit').disabled = false;
    }
  });

  $('auth-back').addEventListener('click', () => showCredentials(true));
  window.addEventListener('storage', event => {
    if (event.key === accountKey) checkUsername();
    if (event.key === sessionKey) returnIfSignedIn();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && !returnIfSignedIn()) showCredentials();
  });
  showCredentials();
})();
