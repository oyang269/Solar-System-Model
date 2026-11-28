'use strict';

// Public deployment of the standalone Solar System Explorer.
const SOLAR_SYSTEM_URL = 'https://my-solar-system-umber.vercel.app/';

const $ = id => document.getElementById(id);
const subjects = Object.keys(curriculum);
const views = [...document.querySelectorAll('.view')];
const accountKey = 'nexora.accounts.v1';
const sessionKey = 'nexora.session.v1';
const durations = { focus: 1500000, break: 300000 };
const freshTimer = () => ({ mode: 'focus', remaining: durations.focus, deadline: null });

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { $('app-status').textContent = 'Browser storage unavailable. Changes will last for this session.'; }
}
const accounts = Object.assign(Object.create(null), read(accountKey, {}));
let signedIn = read(sessionKey, null);
let authMode = 'login';
let challenge = null;
let authBusy = false;
let route = null;
let tutorSubject = 'science';
let quizQuestions = [];
let quizRevision = 0;
let usedElimination = new Set();
const yearName = year => year === 0 ? 'Kindergarten' : 'Year ' + year;
const profile = () => accounts[signedIn]?.profile;
const activeYear = () => profile()?.year ?? Number($('year').value);
const bandFor = year => year < 3 ? 0 : year < 5 ? 1 : year < 7 ? 2 : year < 10 ? 3 : 4;
const level = xp => Math.floor(xp / 100) + 1;
const makeProfile = () => ({
  year: activeYear(), coins: 100, xp: 0, eggs: 0, pets: [], equipped: null, tasks: [],
  timer: freshTimer(), completed: {}, totals: {}, daily: {}, claimed: {}, messages: []
});

const themes = [
  ['daylight', 'Soft Daylight'], ['nebula', 'Deep Nebula'], ['midnight', 'Midnight Focus'],
  ['aurora', 'Aurora Borealis'], ['library', 'Warm Study Library'], ['slate', 'Minimalist Slate']
];
const pets = [
  { name: 'Chrono Owl', icon: '🦉', buff: 'double', description: 'Double XP from lessons and quizzes' },
  { name: 'Pixel Dragon', icon: '🐉', buff: 'hint', description: 'Extra Nessie clue on each quiz question' },
  { name: 'Nebula Fox', icon: '🦊', buff: 'eliminate', description: 'Two-step elimination on each quiz question' },
  { name: 'Logic Golem', icon: '🗿', buff: 'double', description: 'Double XP from lessons and quizzes' },
  { name: 'Syntax Slime', icon: '🟢', buff: 'eliminate', description: 'Two-step elimination on each quiz question' }
];
const goals = [
  { event: 'quiz', name: 'Complete a quiz', period: 'daily', target: 1, coins: 35 },
  { event: 'focus', name: 'Finish a 25-minute focus session', period: 'daily', target: 1, coins: 50 },
  { event: 'ask', name: 'Ask Nessie a question', period: 'daily', target: 1, coins: 20 },
  { event: 'django', name: 'Complete a Django lesson', period: 'milestone', target: 1, coins: 60 },
  { event: 'lesson', name: 'Complete six distinct lessons', period: 'milestone', target: 6, coins: 100 }
];

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function action(text, callback, className) {
  const button = element('button', text, className);
  button.type = 'button';
  button.addEventListener('click', callback);
  return button;
}
function persist(key = signedIn) {
  if (!key || !accounts[key]) return;
  const stored = Object.assign(Object.create(null), read(accountKey, {}));
  stored[key] = accounts[key];
  write(accountKey, stored);
}
function updateIdentity() {
  const user = profile();
  $('auth-open').textContent = user ? accounts[signedIn].name : 'Log in / Sign up';
  if (!user) return;
  $('year').value = user.year;
  $('home-title').textContent = 'Welcome, ' + accounts[signedIn].name;
  $('student-stats').textContent = yearName(user.year) + ' · ' + user.coins + ' Coins · ' + user.xp + ' XP · Level ' + level(user.xp);
}
function todayKey(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join('-');
}
function track(event, day = todayKey()) {
  const user = profile();
  user.totals[event] = (user.totals[event] || 0) + 1;
  const daily = user.daily[day] ||= {};
  daily[event] = (daily[event] || 0) + 1;
  persist();
}
function award(kind, subject) {
  const user = profile();
  const key = [kind, subject, user.year].join(':');
  if (user.completed[key]) return 0;
  const amount = (kind === 'lesson' ? 30 : 50) * (pets[user.equipped]?.buff === 'double' ? 2 : 1);
  user.completed[key] = true;
  user.xp += amount;
  track(kind);
  if (kind === 'lesson' && subject === 'django') track('django');
  updateIdentity();
  return amount;
}

function navigate(focus = false, force = false) {
  const requested = location.hash.slice(1);
  const target = profile()
    ? (['home', 'nessie', 'goals', 'leaderboard', ...subjects].includes(requested) ? requested : 'home')
    : 'welcome';
  const changed = route !== target;
  if (!changed && !force) return;

  route = target;
  const viewId = subjects.includes(target) ? 'subject' : target;
  for (const view of views) view.hidden = view.id !== viewId;
  for (const link of document.querySelectorAll('[data-route]')) {
    if (link.dataset.route === target) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (viewId !== 'subject' || target !== 'science') $('science-lab').hidden = true;
  if (viewId === 'subject') renderSubject(target);
  if (target === 'home') { renderTasks(); updateTimerMode(); renderTimer(); }
  if (target === 'nessie') renderChat();
  if (target === 'goals') renderRewards();
  if (target === 'leaderboard') renderRanking();
  if (focus && changed) {
    $(viewId).querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

for (let year = 0; year <= 12; year++) $('year').add(new Option(yearName(year), year));
$('year').value = profile()?.year ?? read('nexora.preview-year', 7);
$('year').addEventListener('change', () => {
  if (profile()) {
    profile().year = Number($('year').value);
    persist();
    updateIdentity();
  } else write('nexora.preview-year', activeYear());
  if (subjects.includes(route) || route === 'nessie') navigate(false, true);
});
for (const id of subjects) {
  const subject = curriculum[id];
  const nav = element('a');
  nav.href = '#' + id;
  nav.dataset.route = id;
  const icon = element('span', subject.icon);
  icon.setAttribute('aria-hidden', 'true');
  nav.append(icon, element('span', subject.name));
  $('subjects-nav').append(nav);
  const card = element('a', undefined, 'card subject-tile');
  card.href = '#' + id;
  card.style.setProperty('--subject-color', subject.color);
  card.append(element('span', subject.icon, 'subject-icon'), element('strong', subject.name), element('p', subject.short));
  $('subject-cards').append(card);
}
window.addEventListener('hashchange', () => navigate(true));
for (const [key, name] of themes) {
  const button = action(name, () => selectTheme(key), 'theme-swatch');
  button.dataset.themeOption = key;
  $('themes').append(button);
}
function selectTheme(key) {
  if (!themes.some(([id]) => id === key)) key = 'daylight';
  document.documentElement.dataset.theme = key;
  for (const button of $('themes').children) button.setAttribute('aria-pressed', button.dataset.themeOption === key);
  write('nexora.theme', key);
}
selectTheme(read('nexora.theme', 'daylight'));
$('settings-open').addEventListener('click', () => $('settings').showModal());

function validName(name) { return /^[a-zA-Z0-9_]{3,24}$/.test(name); }
function usernameTaken(key) { return Object.hasOwn(accounts, key) || Object.hasOwn(read(accountKey, {}), key); }
function checkUsername() {
  const name = $('username').value.trim();
  const status = $('username-status');
  status.textContent = '';
  status.removeAttribute('data-state');
  if (authMode !== 'signup' || !name) return;
  const valid = validName(name);
  const taken = valid && usernameTaken(name.toLowerCase());
  status.dataset.state = valid && !taken ? 'success' : 'error';
  status.textContent = !valid ? 'Use 3–24 letters, digits or underscores.'
    : taken ? '✕ Username already taken. Try another.' : '✓ Username available';
}
function authScreen(mode) {
  authMode = mode;
  challenge = null;
  $('auth-status').textContent = '';
  $('verification').hidden = true;
  $('signout').hidden = Boolean(!profile());
  $('credentials').hidden = Boolean(profile());
  $('auth-tabs').hidden = Boolean(profile());
  if (profile()) $('signout-copy').textContent = 'Signed in as ' + accounts[signedIn].name + '.';
  $('auth-submit').textContent = mode === 'signup' ? 'Create account' : 'Log in';
  $('password').autocomplete = mode === 'signup' ? 'new-password' : 'current-password';
  for (const button of $('auth-tabs').children) button.setAttribute('aria-pressed', button.dataset.auth === mode);
  $('password').value = '';
  checkUsername();
}
function openAuth(mode) {
  authScreen(mode);
  $('auth').showModal();
}
$('auth-open').addEventListener('click', () => openAuth('login'));
$('welcome-start').addEventListener('click', () => openAuth('signup'));
for (const button of $('auth-tabs').children) button.addEventListener('click', () => authScreen(button.dataset.auth));
$('username').addEventListener('input', checkUsername);
$('auth-back').addEventListener('click', () => authScreen(authMode));
$('auth').addEventListener('close', () => { challenge = null; $('password').value = ''; });
function saltForPassword() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), digit => digit.toString(16).padStart(2, '0')).join('');
}
async function digest(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const result = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 150000 }, key, 256);
  return Array.from(new Uint8Array(result), digit => digit.toString(16).padStart(2, '0')).join('');
}

$('credentials').addEventListener('submit', async event => {
  event.preventDefault();
  if (authBusy) return;
  const name = $('username').value.trim();
  const key = name.toLowerCase();
  const mode = authMode;
  const stored = read(accountKey, {})[key];
  const existing = accounts[key] || (Object.hasOwn(read(accountKey, {}), key) ? stored : null);
  const status = $('auth-status');
  if (!validName(name) || (mode === 'signup' && usernameTaken(key))) {
    status.textContent = 'Choose a valid, available username.';
    return;
  }
  if (mode === 'login' && !existing) {
    status.textContent = 'Username or password is incorrect.';
    return;
  }
  authBusy = true;
  $('auth-submit').disabled = true;
  try {
    const salt = existing?.salt || saltForPassword();
    const hash = await digest($('password').value, salt);
    if (!$('auth').open || mode !== authMode) return;
    if (mode === 'login' && hash !== existing.hash) {
      status.textContent = 'Username or password is incorrect.';
      return;
    }
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    challenge = { key, name, salt, hash, mode, code: String(100000 + seed % 900000), expires: Date.now() + 300000, attempts: 0 };
    $('mfa-display').textContent = challenge.code;
    $('mfa-input').value = '';
    $('credentials').hidden = true;
    $('auth-tabs').hidden = true;
    $('verification').hidden = false;
    status.textContent = '';
    $('mfa-input').focus();
  } catch {
    status.textContent = 'This browser could not verify the demo password. Try opening Nexora over HTTPS or localhost.';
  } finally {
    $('password').value = '';
    $('auth-submit').disabled = false;
    authBusy = false;
  }
});
$('verification').addEventListener('submit', event => {
  event.preventDefault();
  if (!challenge || Date.now() > challenge.expires || challenge.attempts >= 5) {
    authScreen(authMode);
    $('auth-status').textContent = 'The code expired. Enter your credentials again.';
    return;
  }
  if ($('mfa-input').value !== challenge.code) {
    challenge.attempts++;
    $('auth-status').textContent = 'That code did not match. Try the displayed demo code.';
    return;
  }
  const { key, name, salt, hash, mode } = challenge;
  if (mode === 'signup' && usernameTaken(key)) {
    authScreen(mode);
    $('auth-status').textContent = 'That username was just taken. Try another.';
    return;
  }
  Object.assign(accounts, read(accountKey, {}));
  if (mode === 'signup') {
    const user = makeProfile();
    if (!Object.keys(accounts).length) {
      user.tasks = read('study-hub.tasks', []);
      user.timer = read('study-hub.timer', freshTimer());
    }
    accounts[key] = { name, salt, hash, profile: user };
    persist(key);
  }
  signedIn = key;
  challenge = null;
  write(sessionKey, signedIn);
  $('auth').close();
  updateIdentity();
  navigate(true, true);
});
$('logout').addEventListener('click', () => {
  pauseMusic();
  for (const id of ['task-input', 'chat-input', 'timer-status', 'jackpot-status']) {
    const control = $(id);
    if ('value' in control) control.value = '';
    else control.textContent = '';
  }
  for (const reel of $('reels').children) reel.textContent = '–';
  signedIn = null;
  write(sessionKey, null);
  $('auth').close();
  location.hash = 'home';
  updateIdentity();
  navigate(true, true);
});

function activeLesson(subject = route) {
  return curriculum[subject].lessons[bandFor(activeYear())];
}
const yearlyPractice = [
  'Point to one example and name it.',
  'Choose two examples and say what you notice.',
  'Draw a picture or tell someone what changed.',
  'Describe what happens in your own words.',
  'Compare two cases and give a reason for the difference.',
  'Label the important parts of a diagram or example.',
  'Make a prediction and check it against the model.',
  'Explain the result using two terms from the lesson.',
  'Change one variable or piece of evidence and compare the result.',
  'Write a claim and support it with a specific observation.',
  'Describe one assumption and test what happens when you change it.',
  'Compare two explanations and identify where each falls short.',
  'Evaluate the evidence and propose a follow-up investigation.'
];
function loadSolarLab() {
  const frame = $('solar-frame');
  if (frame.hasAttribute('src')) return;
  const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const url = SOLAR_SYSTEM_URL.trim() || (local ? '../solar-system/index.html' : '');
  if (!url) return;
  frame.src = url;
  frame.hidden = false;
  $('lab-placeholder').hidden = true;
  $('fullscreen').hidden = typeof frame.requestFullscreen !== 'function';
}
$('fullscreen').addEventListener('click', async () => {
  try { await $('solar-frame').requestFullscreen(); }
  catch { $('frame-status').textContent = 'Fullscreen is unavailable here. The inline simulator is still available.'; }
});
function formatLesson(subject) {
  const [topic, explanation, modelTask] = activeLesson(subject);
  $('lesson-copy').replaceChildren(element('h3', topic), element('p', explanation), element('p', modelTask), element('p', yearlyPractice[activeYear()]));
}
function renderSubject(subject) {
  const band = bandFor(activeYear());
  const info = curriculum[subject];
  $('subject-year').textContent = yearName(activeYear());
  $('subject-title').textContent = info.name;
  $('subject-intro').textContent = activeLesson(subject)[0];
  $('visual-title').textContent = info.visual;
  $('science-lab').hidden = subject !== 'science';
  $('visual-card').hidden = subject === 'science';
  $('visual').replaceChildren();
  if (subject === 'science') loadSolarLab();
  else models[subject](band);
  formatLesson(subject);
  updateLessonButton();
  renderQuiz();
}

function updateLessonButton() {
  const done = profile().completed[['lesson', route, activeYear()].join(':')];
  $('complete-lesson').disabled = Boolean(done);
  $('complete-lesson').textContent = done ? 'Lesson completed' : 'Complete lesson';
}
$('complete-lesson').addEventListener('click', () => {
  const earned = award('lesson', route);
  $('app-status').textContent = earned ? 'Lesson complete. ' + earned + ' XP earned.' : 'Lesson already completed.';
  updateLessonButton();
});

function makeSelect(label, options) {
  const wrapper = element('label', label + ' ');
  const select = document.createElement('select');
  for (const text of options) select.add(new Option(text));
  wrapper.append(select);
  return [wrapper, select];
}
function makeSlider(label, min, max, initial, step = 1) {
  const wrapper = element('label', label + ' ');
  const input = document.createElement('input');
  Object.assign(input, { type: 'range', min, max, value: initial, step });
  wrapper.append(input);
  return [wrapper, input];
}
function tabModel(container, entries, onSelect) {
  const buttons = element('div', undefined, 'pills');
  const output = element('div', undefined, 'model-readout');
  output.setAttribute('aria-live', 'polite');
  const select = index => {
    [...buttons.children].forEach((button, i) => button.setAttribute('aria-pressed', index === i));
    onSelect(entries[index], output);
  };
  entries.forEach(([label], index) => buttons.append(action(label, () => select(index))));
  container.append(buttons, output);
  select(0);
}

const models = {
  math(band) {
    const types = [['Number line', 'Triangle', 'Square'], ['Square', 'Rectangle', 'Number line'], ['Coordinate point'], ['Linear', 'Quadratic'], ['Sine', 'Linear', 'Quadratic']][band];
    const [modeLabel, mode] = makeSelect('Model', types);
    const [sliderLabel, slider] = makeSlider(band < 2 ? 'Value' : band === 2 ? 'x' : 'Coefficient a',
      band < 2 ? 1 : -4, band < 2 ? 8 : 4, band < 2 ? Math.min(8, activeYear() + 2) : 1);
    const [yLabel, ySlider] = makeSlider(band === 2 ? 'y' : 'Intercept b', -4, 4, 0);
    const canvas = document.createElement('canvas');
    canvas.width = 680;
    canvas.height = 320;
    canvas.className = 'graph';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Number line, geometric figure, or Cartesian plot controlled by the inputs above.');
    const output = element('p', undefined, 'model-readout');
    const controls = element('div', undefined, 'model-controls');
    controls.append(modeLabel, sliderLabel, yLabel);
    $('visual').append(controls, canvas, output);
    const ctx = canvas.getContext('2d');

    function line(x1, y1, x2, y2, color, width = 1) {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    function dot(x, y) {
      ctx.fillStyle = '#5b45ce';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    function draw() {
      const a = Number(slider.value), b = Number(ySlider.value);
      const kind = mode.value;
      yLabel.hidden = band < 2 || kind === 'Sine';
      ctx.clearRect(0, 0, 680, 320);
      ctx.font = '17px system-ui';
      ctx.fillStyle = '#18223b';
      if (kind === 'Number line') {
        line(60, 150, 620, 150, '#526185', 2);
        for (let i = 0; i <= 8; i++) {
          line(65 + 68 * i, 140, 65 + 68 * i, 160, '#526185');
          ctx.fillText(i, 61 + 68 * i, 182);
        }
        dot(65 + 68 * a, 150);
        output.textContent = 'The dot is at ' + a + '.';
        return;
      }
      if (['Square', 'Rectangle', 'Triangle'].includes(kind)) {
        const height = a * 23, width = kind === 'Rectangle' ? height * 1.5 : height;
        const left = 340 - width / 2, top = 160 - height / 2;
        ctx.fillStyle = '#7c68dc';
        if (kind === 'Triangle') {
          ctx.beginPath();
          ctx.moveTo(340, top);
          ctx.lineTo(left + width, top + height);
          ctx.lineTo(left, top + height);
          ctx.closePath();
          ctx.fill();
          output.textContent = 'Triangle · 3 sides and 3 corners.';
        } else {
          ctx.fillRect(left, top, width, height);
          output.textContent = kind + ' · side lengths ' + a + ' and ' + (width / 23) + ' · perimeter ' + 2 * (a + width / 23) + '.';
        }
        return;
      }
      for (let tick = -12; tick <= 12; tick++) {
        line(340 + tick * 26, 0, 340 + tick * 26, 320, '#d9dff0');
        if (tick >= -6 && tick <= 6) line(0, 160 + tick * 26, 680, 160 + tick * 26, '#d9dff0');
      }
      line(0, 160, 680, 160, '#526185', 2);
      line(340, 0, 340, 320, '#526185', 2);
      ctx.fillText('x', 658, 149);
      ctx.fillText('y', 351, 20);
      if (kind === 'Coordinate point') {
        dot(340 + 26 * a, 160 - 26 * b);
        output.textContent = 'Point (' + a + ', ' + b + '). Each grid square represents one unit.';
        return;
      }
      const evaluate = kind === 'Linear' ? x => a * x + b : kind === 'Quadratic' ? x => a * x * x + b : x => a * Math.sin(x);
      ctx.beginPath();
      ctx.strokeStyle = '#5b45ce';
      ctx.lineWidth = 3;
      for (let pixel = 0; pixel <= 680; pixel += 2) {
        const x = (pixel - 340) / 26;
        ctx[pixel === 0 ? 'moveTo' : 'lineTo'](pixel, 160 - evaluate(x) * 26);
      }
      ctx.stroke();
      output.textContent = kind === 'Sine' ? 'y = ' + a + ' sin(x) · Amplitude ' + Math.abs(a) + '.'
        : 'y = ' + a + (kind === 'Quadratic' ? 'x²' : 'x') + (b < 0 ? ' − ' : ' + ') + Math.abs(b) + '.';
    }
    for (const control of [mode, slider, ySlider]) control.addEventListener('input', draw);
    draw();
  },
  english(band) {
    const builders = [
      [['Who?', 'Sam', 'A cat', 'The dog'], ['Doing what?', 'runs.', 'jumps.', 'sits.']],
      [['Character', 'Mia opens the gate.', 'Leo finds a key.'], ['Problem', 'A puppy escapes.', 'The key does not fit.'], ['Ending', 'A friend catches the puppy.', 'Leo asks a neighbor for help.']],
      [['Main clause', 'We turned back', 'The team waited'], ['Dependent clause', 'because it started raining.', 'until the storm passed.']],
      [['Claim', 'The poem makes time feel threatening.', 'The speaker finds comfort in nature.'], ['Evidence', '“Time is a thief.”', '“The trees sheltered me.”'], ['Effect', 'The metaphor presents time as a force that steals.', 'The description makes nature feel protective.']],
      [['Thesis', 'The speech turns private worry into shared resolve.', 'The speech builds trust through expertise.'], ['Technique', 'The speaker repeats “we can” at the start of each paragraph.', 'The speaker cites years of experience.'], ['Audience effect', 'Repetition binds listeners into a collective identity.', 'The speaker’s credibility makes the proposal more persuasive.']]
    ];
    const controls = element('div', undefined, 'model-controls');
    const output = element('blockquote', undefined, 'model-readout');
    output.setAttribute('aria-live', 'polite');
    const selects = builders[band].map(([label, ...choices]) => {
      const [wrapper, select] = makeSelect(label, choices);
      controls.append(wrapper);
      return select;
    });
    const update = () => { output.textContent = selects.map(select => select.value).join(' '); };
    selects.forEach(select => select.addEventListener('change', update));
    $('visual').append(controls, output);
    if (band === 0) {
      const [wordLabel, word] = makeSelect('Listen for the first sound', ['sock', 'map', 'dog', 'bat']);
      const sound = element('p', '', 'model-readout');
      const showSound = () => {
        sound.textContent = word.value.startsWith('s') ? '“Sock” and “sun” both start with /s/.' : 'Say “' + word.value + '” and “sun” aloud. Their first sounds are different.';
      };
      word.addEventListener('change', showSound);
      $('visual').append(wordLabel, sound);
      showSound();
    }
    update();
  },
  history(band) {
    tabModel($('visual'), historyEntries[band], ([label, description], output) => {
      output.replaceChildren(element('h3', label), element('p', description));
    });
  },
  geography(band) {
    const container = $('visual');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 640 270');
    svg.setAttribute('class', 'world-map');
    svg.setAttribute('aria-label', 'Schematic world regions map');
    const coast = document.createElementNS(svg.namespaceURI, 'path');
    coast.setAttribute('d', 'M55 63L92 34 156 40 205 61 189 86 160 89 146 124 113 106 108 86 79 88Z M141 115L167 125 185 126 215 151 203 178 182 198 164 236 153 210 145 176Z M224 33L258 23 295 35 279 64 249 70Z M280 82L306 55 386 45 432 54 485 48 544 62 581 87 548 109 501 110 472 149 446 137 420 116 389 111 376 124 341 102 313 105Z M285 97L334 93 359 115 348 156 323 191 302 171 292 136 270 123Z M490 173L528 160 575 173 589 205 544 211 514 204Z');
    coast.setAttribute('fill', '#add3b7');
    coast.setAttribute('stroke', '#74a48b');
    svg.append(coast);
    const note = element('div', undefined, 'model-readout');
    note.setAttribute('aria-live', 'polite');
    const markers = [];
    const list = element('div', undefined, 'pills');
    const regionNote = index => {
      const [name, location, simple, advanced] = worldRegions[index];
      const info = band === 0 ? name + ' is in ' + location + '.' : simple + (band >= 3 ? ' ' + advanced : '');
      note.replaceChildren(element('h3', name + ' · ' + location), element('p', info));
      markers.forEach((marker, i) => marker.classList.toggle('active', i === index));
      [...list.children].forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    };
    worldRegions.forEach(([name, , , , x, y], index) => {
      const marker = document.createElementNS(svg.namespaceURI, 'circle');
      marker.setAttribute('cx', x);
      marker.setAttribute('cy', y);
      marker.setAttribute('r', '8');
      marker.setAttribute('aria-hidden', 'true');
      marker.addEventListener('click', () => regionNote(index));
      markers.push(marker);
      svg.append(marker);
      list.append(action(name, () => regionNote(index)));
    });
    if (band >= 3) {
      const plate = document.createElementNS(svg.namespaceURI, 'path');
      plate.setAttribute('d', 'M145 120Q143 168 157 221 M430 108Q449 82 477 108');
      plate.setAttribute('class', 'plate-line');
      svg.insertBefore(plate, coast.nextSibling);
    }
    container.append(svg, list, note);
    regionNote(0);
  },
  django(band) {
    const indices = [[0, 2], [0, 2, 3], [1, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4]][band];
    const entries = indices.map(index => {
      if (band <= 2 && index === 2) {
        return band < 2
          ? ['View', 'def home(request):\n    return render(request, "home.html", {"title": "Hello"})', 'The view chooses a page and sends a title to it.']
          : ['View', 'def lessons(request):\n    lessons = Lesson.objects.all()\n    return render(request, "lessons.html", {"lessons": lessons})', 'The view asks the model for lessons and sends them to the template.'];
      }
      if (band < 2 && index === 0) return ['Routing', 'path("", views.home)', 'The empty path matches the home page and calls the home view.'];
      if (band === 1 && index === 3) return ['Template', '<h1>{{ title }}</h1>', 'The template displays the title supplied by the view.'];
      if (band === 2 && index === 3) return ['Template', '{% for lesson in lessons %}\n  <h2>{{ lesson.title }}</h2>\n{% endfor %}', 'The template renders a title for each lesson.'];
      return djangoSteps[index];
    });
    tabModel($('visual'), entries, ([label, code, description], output) => {
      const pre = element('pre');
      pre.append(element('code', code));
      output.replaceChildren(element('h3', label), pre, element('p', description));
    });
  }
};

function shuffled(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function renderQuiz() {
  const source = activeLesson().slice(3);
  const year = activeYear();
  quizQuestions = Array.from({ length: route === 'science' ? 5 : 2 }, (_, offset) => source[(year + offset) % source.length])
    .map(([prompt, answer, ...wrong]) => ({ prompt, answer, choices: shuffled([answer, ...wrong]), wrong }));
  quizRevision++;
  usedElimination = new Set();
  const buff = pets[profile().equipped]?.buff;
  $('quiz-score').textContent = '';
  $('quiz-questions').replaceChildren(...quizQuestions.map(({ prompt, answer, choices, wrong }, index) => {
    const field = document.createElement('fieldset');
    field.append(element('legend', (index + 1) + '. ' + prompt));
    const incorrect = [];
    for (const choice of choices) {
      const label = element('label', undefined, 'quiz-option');
      const input = document.createElement('input');
      Object.assign(input, { type: 'radio', name: 'question-' + index, value: choice, required: true });
      label.append(input, element('span', choice));
      field.append(label);
      if (choice !== answer) incorrect.push(input);
    }
    const feedback = element('p', '', 'quiz-feedback');
    feedback.id = 'feedback-' + index;
    field.setAttribute('aria-describedby', feedback.id);
    const perk = element('div', undefined, 'actions');
    const clue = element('p', '', 'perk-note');
    clue.setAttribute('role', 'status');
    if (buff === 'hint') {
      perk.append(action('Ask Nessie for a clue', () => {
        clue.textContent = 'Clue · Rule out “' + wrong[0] + '”. In the lesson, look for this idea: ' + activeLesson()[1].split('. ')[0] + (activeLesson()[1].split('. ')[0].endsWith('.') ? '' : '.');
      }));
    }
    if (buff === 'eliminate') {
      const candidates = shuffled(incorrect);
      const button = action('50/50 · Step 1 of 2', () => {
        const key = quizRevision + ':' + index;
        const step = usedElimination.has(key) ? 1 : 0;
        const option = candidates[step];
        option.checked = false;
        option.disabled = true;
        option.closest('label').classList.add('eliminated');
        usedElimination.add(key);
        button.textContent = step === 0 ? '50/50 · Step 2 of 2' : '50/50 used';
        button.disabled = step === 1;
        clue.textContent = step === 0 ? 'One wrong answer removed.' : 'Two options remain.';
        clearQuizScore();
      });
      perk.append(button);
    }
    field.append(perk, clue, feedback);
    return field;
  }));
}
function clearQuizScore() {
  $('quiz-score').textContent = '';
  for (const node of $('quiz-questions').querySelectorAll('.quiz-feedback')) node.textContent = '';
}
$('quiz').addEventListener('change', clearQuizScore);
$('quiz').addEventListener('reset', event => {
  event.preventDefault();
  renderQuiz();
});
$('quiz').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  let correct = 0;
  quizQuestions.forEach(({ answer }, index) => {
    const matches = data.get('question-' + index) === answer;
    if (matches) correct++;
    $('feedback-' + index).textContent = matches ? 'Correct.' : 'Review this answer · ' + answer;
  });
  const earned = award('quiz', route);
  if (!earned && !profile().daily[todayKey()]?.quiz) track('quiz');
  $('quiz-score').textContent = 'Score: ' + correct + ' of ' + quizQuestions.length + '.' + (earned ? ' +' + earned + ' XP.' : '');
});

for (const subject of subjects) {
  const button = action(subject === 'math' ? 'Maths' : subject === 'django' ? 'Django' : curriculum[subject].name, () => {
    tutorSubject = subject;
    renderChat();
  });
  button.dataset.subject = subject;
  $('tutor-subjects').append(button);
}
const tutorTopics = {
  science: [
    [/planet|orbit|star|sun/, ['Earth goes around the Sun. That trip is an orbit.', 'An orbit is the path a planet follows around the Sun.', 'Orbiting planets continually accelerate toward the Sun because of gravity.', 'Gravity changes a planet’s velocity continuously. In a circular model it supplies centripetal acceleration.', 'For a circular orbit around a dominant mass M, equate GM/r² with v²/r to get v = √(GM/r).']],
    [/day|rotat|spin/, ['Earth spins. We get daylight when our side faces the Sun.', 'Earth’s spin makes the day and night cycle.', 'Rotation is a spin around an axis. An orbit is a trip around another object.']]
  ],
  math: [
    [/slope|linear|gradient|line/, ['Walk right one space on a number line and say the next number.', 'On a graph, follow the line from left to right and describe how it changes.', 'Compare the horizontal and vertical changes between two points.', 'Slope is rise divided by run. With (1, 2) and (3, 6), the slope is (6 − 2)/(3 − 1) = 2.']],
    [/quadratic|parabola|sine|trig/, ['Try counting several steps on the number line.', 'Compare the sides of two shapes.', 'Plot sample points such as (1, 1) and (2, 4).', 'A squared term produces a parabola. Try x = −2, 0 and 2 in y = x².', 'For a sine wave, compare its amplitude and period. The formula y = a sin(bx) has amplitude |a| and period 2π/|b| when b ≠ 0.']]
  ],
  english: [
    [/noun|verb|grammar|sentence/, ['A noun can name a person, animal or thing. A verb can tell what it does.', 'Try “The dog runs.” Dog names the animal and runs tells what it does.', 'Find the subject and verb, then ask whether the group of words can stand alone.']],
    [/metaphor|thesis|essay|rhetor|evidence/, ['Tell what happened in the story, then point to a detail.', 'Find a detail that shows how the character feels.', 'Make one claim and choose a line that directly supports it.', 'A metaphor identifies one thing as another. Explain how the comparison shapes the reader’s interpretation.', 'Make a contestable thesis, cite a specific rhetorical choice, and explain its effect in relation to audience and purpose.']]
  ],
  history: [
    [/source|evidence|primary/, ['An old photo can show what a place looked like.', 'An object made long ago is a clue about how people lived.', 'Ask when a source was made and who made it.', 'A primary source comes from the time or event you are studying. Identify its author, audience and purpose.', 'Interrogate provenance and purpose, then corroborate the account with evidence produced independently.']],
    [/timeline|cause|egypt|trade/, ['Put the events in order, starting with what happened first.', 'Ancient communities used rivers for water and transport.', 'Trade carried goods and ideas. Look for objects that show contact between regions.', 'Separate a long-term condition from an immediate trigger.']]
  ],
  geography: [
    [/biome|climat|desert|rainforest/, ['A rainforest gets lots of rain. A desert gets very little.', 'Compare a rainforest and desert by the amount of rain they receive.', 'Temperature and precipitation help determine which plants can grow in a biome.', 'Distinguish long-term climate from short-term weather before using climate data to explain a biome.']],
    [/plate|tectonic|earthquake|mountain/, ['Earth has large pieces of hard surface that move very slowly.', 'Mountains can form where large pieces of Earth’s surface push together.', 'When plates meet, part of one can slide under the other.', 'Convergent boundaries can involve subduction or continental collision. Compare the Andes and Himalaya.', 'Distinguish hazard from exposure and vulnerability when estimating earthquake risk near a plate boundary.']]
  ],
  django: [
    [/model|mvt|template|view|route|url/, ['Django chooses a page when you ask for an address.', 'A route sends a request to a view. A template helps the view build the page.', 'A model describes data, a view handles the request, and a template renders HTML.', 'Trace the URL converter into the view argument, query the model, then pass the object in template context.']],
    [/auth|login|session|password/, ['Logging in helps a site recognize you.', 'A login checks your name and password before showing a private page.', 'Django checks a password against a stored hash and remembers a logged-in user through a session.', 'AuthenticationForm checks credentials. login() records the user in the session, and @login_required restricts the view.']]
  ]
};
function tutorReply(text) {
  const [topic, explanation, task, question] = activeLesson(tutorSubject);
  const year = activeYear(), band = bandFor(year);
  const label = yearName(year) + ' · ' + curriculum[tutorSubject].name;
  if (/plan|study tip|revision|revise/i.test(text)) {
    return label + '\n1. Read the lesson on ' + topic.toLowerCase() + '.\n2. ' + task + '\n3. ' + yearlyPractice[year] + '\n4. Try the quiz and revisit any answer you want to explain better.';
  }
  if (/hint|clue|stuck/i.test(text)) {
    return label + '\nTry this question: ' + question[0] + '\nLook for the idea in the lesson explanation: ' + explanation.split(/(?<=\.)\s/)[0] + '\nThen test your guess in the model.';
  }
  const matched = tutorTopics[tutorSubject].find(([keyword]) => keyword.test(text.toLowerCase()));
  if (matched) {
    const steps = matched[1];
    return label + '\n' + steps[Math.min(band, steps.length - 1)] + '\nTry it: ' + yearlyPractice[year];
  }
  if (/lesson|explain|help|teach|learn/i.test(text)) return label + '\n' + explanation + '\nTry it: ' + task;
  return label + '\nI can help with “' + topic + '” and the topics in this subject. Tell me which part you want to understand, or choose a quick prompt.';
}
function renderChat() {
  if (!profile()) return;
  for (const button of $('tutor-subjects').children) button.setAttribute('aria-pressed', button.dataset.subject === tutorSubject);
  const messages = profile().messages.filter(message => message.subject === tutorSubject);
  const log = $('chat-log');
  const nodes = messages.length
    ? messages.map(message => {
      const bubble = element('div', undefined, 'message ' + (message.student ? 'student' : 'nessie'));
      bubble.append(element('strong', message.student ? 'You' : 'Nessie'), element('p', message.text));
      return bubble;
    })
    : [element('p', 'Hi! I’m Nessie. Ask me about ' + activeLesson(tutorSubject)[0].toLowerCase() + ', or pick a prompt.', 'message nessie')];
  log.replaceChildren(...nodes);
  log.scrollTop = log.scrollHeight;
}
function askNessie(text) {
  const prompt = text.trim();
  if (!prompt) return;
  const user = profile();
  user.messages.push({ subject: tutorSubject, student: true, text: prompt },
    { subject: tutorSubject, student: false, text: tutorReply(prompt) });
  if (user.messages.length > 120) user.messages.splice(0, user.messages.length - 120);
  track('ask');
  renderChat();
}
$('chat-form').addEventListener('submit', event => {
  event.preventDefault();
  askNessie($('chat-input').value);
  $('chat-input').value = '';
});
for (const button of $('quick-prompts').children) button.addEventListener('click', () => askNessie(button.textContent));

function renderRewards() {
  const user = profile();
  const day = todayKey();
  $('wallet').textContent = user.coins + ' Coins · ' + user.eggs + ' unhatched ' + (user.eggs === 1 ? 'egg' : 'eggs');
  $('spin').disabled = user.coins < 50;
  $('hatch').disabled = !user.eggs || user.pets.length === pets.length;
  $('goal-list').replaceChildren(...goals.map(({ event, name, period, target, coins }) => {
    const claimId = period === 'daily' ? event + ':' + day : event;
    const progress = period === 'daily' ? (user.daily[day]?.[event] || 0) : (user.totals[event] || 0);
    const claimed = user.claimed[claimId];
    const row = element('div', undefined, 'reward-row');
    const label = element('div');
    label.append(element('strong', name), element('p', (period === 'daily' ? 'Daily' : 'Milestone') + ' · ' + Math.min(progress, target) + '/' + target + ' · ' + coins + ' Coins'));
    const button = action(claimed ? 'Claimed' : 'Claim', () => {
      if (user.claimed[claimId] || (period === 'daily' && day !== todayKey())) { renderRewards(); return; }
      user.claimed[claimId] = true;
      user.coins += coins;
      persist();
      updateIdentity();
      renderRewards();
    });
    button.disabled = Boolean(claimed) || progress < target;
    row.append(label, button);
    return row;
  }));
  const collection = user.pets.map(index => {
    const pet = pets[index];
    const row = element('div', undefined, 'reward-row');
    const label = element('div');
    label.append(element('strong', pet.icon + ' ' + pet.name), element('p', pet.description));
    const equipped = user.equipped === index;
    const button = action(equipped ? 'Unequip' : 'Equip', () => {
      user.equipped = equipped ? null : index;
      persist();
      renderRewards();
    });
    button.setAttribute('aria-pressed', equipped);
    row.append(label, button);
    return row;
  });
  $('pets').replaceChildren(...(collection.length ? collection : [element('p', 'Hatch a Mystery Egg to meet your first pet.')]));
}
function randomBelow(limit) {
  const buffer = new Uint32Array(1);
  const ceiling = Math.floor(2 ** 32 / limit) * limit;
  do { crypto.getRandomValues(buffer); } while (buffer[0] >= ceiling);
  return buffer[0] % limit;
}
$('spin').addEventListener('click', () => {
  const user = profile();
  if (user.coins < 50) return;
  const reels = Array.from({ length: 3 }, () => 1 + randomBelow(9));
  const win = reels.every(number => number === reels[0]);
  user.coins -= 50;
  if (win) user.eggs++;
  for (const [index, reel] of [...$('reels').children].entries()) reel.textContent = reels[index];
  $('jackpot-status').textContent = reels.join(' · ') + (win ? ' — jackpot! You won a Mystery Egg.' : ' — no match.');
  persist();
  updateIdentity();
  renderRewards();
});
$('hatch').addEventListener('click', () => {
  const user = profile();
  const available = pets.map((_, index) => index).filter(index => !user.pets.includes(index));
  if (!user.eggs || !available.length) return;
  const next = available[randomBelow(available.length)];
  user.eggs--;
  user.pets.push(next);
  persist();
  $('jackpot-status').textContent = 'Your egg hatched into ' + pets[next].name + '!';
  renderRewards();
});
function renderRanking() {
  const stored = read(accountKey, {});
  for (const [key, account] of Object.entries(stored)) if (key !== signedIn) accounts[key] = account;
  const entries = Object.entries(accounts)
    .sort(([, first], [, second]) => second.profile.xp - first.profile.xp || first.name.localeCompare(second.name));
  let rank = 0;
  $('ranking').replaceChildren(...entries.map(([key, account], index) => {
    const user = account.profile;
    if (index === 0 || user.xp !== entries[index - 1][1].profile.xp) rank = index + 1;
    const row = document.createElement('tr');
    if (key === signedIn) row.className = 'current-student';
    row.append(...[rank, account.name + (key === signedIn ? ' (you)' : ''), user.xp, level(user.xp), pets[user.equipped]?.name || '—'].map(value => element('td', value)));
    return row;
  }));
}

function renderTimer(now = Date.now()) {
  if (!profile()) return;
  const timer = profile().timer;
  const remaining = timer.deadline === null ? timer.remaining : Math.max(0, timer.deadline - now);
  if (remaining === 0 && timer.deadline !== null) {
    const finished = new Date(timer.deadline);
    timer.deadline = null;
    timer.remaining = 0;
    if (timer.mode === 'focus') track('focus', todayKey(finished));
    else persist();
    $('timer-status').textContent = timer.mode === 'focus' ? 'Focus session complete. Time for a break.' : 'Break complete. Ready to focus again?';
    if (route === 'goals') renderRewards();
  }
  const seconds = Math.ceil(remaining / 1000);
  const display = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  if ($('clock').textContent !== display) $('clock').textContent = display;
  const label = timer.deadline === null ? 'Start' : 'Pause';
  if ($('timer-toggle').textContent !== label) $('timer-toggle').textContent = label;
}
const timerModes = [...document.querySelectorAll('[data-timer]')];
function updateTimerMode() {
  for (const button of timerModes) button.setAttribute('aria-pressed', button.dataset.timer === profile().timer.mode);
}
function resetTimer(mode = profile().timer.mode) {
  profile().timer = { mode, remaining: durations[mode], deadline: null };
  $('timer-status').textContent = '';
  persist();
  updateTimerMode();
  renderTimer();
}
for (const button of timerModes) button.addEventListener('click', () => {
  if (profile().timer.mode !== button.dataset.timer) resetTimer(button.dataset.timer);
});
$('timer-reset').addEventListener('click', () => resetTimer());
$('timer-toggle').addEventListener('click', () => {
  const now = Date.now();
  renderTimer(now);
  const timer = profile().timer;
  if (timer.deadline === null) {
    timer.remaining ||= durations[timer.mode];
    timer.deadline = now + timer.remaining;
    $('timer-status').textContent = '';
  } else {
    timer.remaining = Math.max(0, timer.deadline - now);
    timer.deadline = null;
  }
  persist();
  renderTimer(now);
});
setInterval(renderTimer, 250);

function renderTaskProgress() {
  const tasks = profile().tasks;
  $('task-progress').textContent = tasks.length
    ? tasks.filter(task => task.done).length + ' of ' + tasks.length + ' complete'
    : 'Add your first study task.';
}
function renderTasks() {
  const tasks = profile().tasks, list = $('tasks');
  list.replaceChildren(...tasks.map((task, index) => {
    const row = document.createElement('li');
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    Object.assign(checkbox, { type: 'checkbox', checked: task.done });
    checkbox.addEventListener('change', () => { task.done = checkbox.checked; persist(); renderTaskProgress(); });
    label.append(checkbox, element('span', task.text));
    const remove = action('Remove', () => {
      tasks.splice(index, 1);
      persist();
      renderTasks();
      (list.children[Math.min(index, tasks.length - 1)]?.querySelector('button') || $('task-input')).focus();
    });
    remove.setAttribute('aria-label', 'Remove task ' + task.text);
    row.append(label, remove);
    return row;
  }));
  renderTaskProgress();
}
$('task-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = $('task-input'), text = input.value.trim();
  if (text) {
    profile().tasks.push({ text, done: false });
    persist();
    renderTasks();
  }
  input.value = '';
  input.focus();
});

let audio, master, sources = [], musicPlaying = false;
function tone(frequency, volume, type) {
  const oscillator = audio.createOscillator(), gain = audio.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  gain.gain.value = volume;
  oscillator.connect(gain).connect(master);
  oscillator.start();
  sources.push(oscillator);
  return gain;
}
function noise(track) {
  const buffer = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  let brown = 0;
  for (let i = 0; i < samples.length; i++) {
    const random = Math.random() * 2 - 1;
    brown = (brown + .025 * random) / 1.025;
    samples[i] = (track === 2 ? brown * 2.8 : random * .24)
      * Math.min(1, i / 1200, (samples.length - i - 1) / 1200);
  }
  const source = audio.createBufferSource(), filter = audio.createBiquadFilter();
  source.buffer = buffer;
  source.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = track === 2 ? 560 : 2600;
  source.connect(filter).connect(master);
  source.start();
  sources.push(source);
}
function buildTrack() {
  for (const source of sources) { source.stop(); source.disconnect(); }
  sources = [];
  const track = $('track').selectedIndex;
  if (track === 0) {
    [130.81, 196, 261.63, 329.63].forEach((frequency, index) => tone(frequency, .058 / (index + 1), index === 0 ? 'triangle' : 'sine'));
  } else {
    noise(track);
    if (track === 1) {
      [523.25, 659.25].forEach((frequency, index) => {
        const gain = tone(frequency, 0, 'sine');
        const LFO = audio.createOscillator(), depth = audio.createGain();
        LFO.frequency.value = .12 + index * .047;
        const wave = audio.createWaveShaper();
        wave.curve = Float32Array.from({ length: 257 }, (_, i) => Math.max(0, (i - 215) / 41) ** 3);
        depth.gain.value = .018;
        LFO.connect(wave).connect(depth).connect(gain.gain);
        LFO.start();
        sources.push(LFO);
      });
    }
  }
}
function updateMusic() {
  $('music-toggle').textContent = musicPlaying ? 'Pause' : 'Play';
  if (audio) master.gain.setTargetAtTime(musicPlaying ? Number($('volume').value) * .45 : 0, audio.currentTime, .04);
}
function pauseMusic() {
  musicPlaying = false;
  updateMusic();
  if (audio) {
    for (const source of sources) { source.stop(); source.disconnect(); }
    sources = [];
    audio.suspend().catch(() => {});
  }
}
$('music-toggle').addEventListener('click', async () => {
  if (musicPlaying) { pauseMusic(); return; }
  const button = $('music-toggle');
  button.disabled = true;
  $('music-status').textContent = '';
  try {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      master = audio.createGain();
      master.gain.value = 0;
      master.connect(audio.destination);
    }
    await audio.resume();
    if (!profile()) { pauseMusic(); return; }
    if (!sources.length) buildTrack();
    musicPlaying = true;
    updateMusic();
  } catch {
    $('music-status').textContent = 'Audio is unavailable in this browser.';
  } finally {
    button.disabled = false;
  }
});
$('volume').addEventListener('input', updateMusic);
$('track').addEventListener('change', () => { if (musicPlaying) buildTrack(); });

window.addEventListener('storage', event => {
  if (event.key === accountKey && route === 'leaderboard') renderRanking();
  if (event.key === accountKey && $('auth').open) checkUsername();
});
updateIdentity();
navigate();
