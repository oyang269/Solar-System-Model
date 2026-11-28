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
let currentTopic = null;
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
  timer: freshTimer(), materials: [], completed: {}, totals: {}, daily: {}, claimed: {}, messages: []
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
  const key = progressKey(kind, subject);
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
  const [requested, folder] = location.hash.slice(1).split('/');
  const target = profile()
    ? (['home', 'nessie', 'missions', 'leaderboard', ...subjects].includes(requested) ? requested : requested === 'goals' ? 'missions' : 'home')
    : 'welcome';
  const folders = topicCatalog[target];
  const topic = folders ? (Object.hasOwn(folders, folder) ? folder : Object.keys(folders)[0]) : null;
  const changed = route !== target || currentTopic !== topic;
  if (!changed && !force) return;

  route = target;
  currentTopic = topic;
  const viewId = subjects.includes(target) ? 'subject' : target === 'missions' ? 'goals' : target;
  for (const view of views) view.hidden = view.id !== viewId;
  for (const link of document.querySelectorAll('[data-route]')) {
    if (link.dataset.route === target) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (viewId !== 'subject' || target !== 'science' || topic !== 'astronomy') $('science-lab').hidden = true;
  if (viewId === 'subject') renderSubject(target);
  if (target === 'home') { renderTasks(); updateTimerMode(); renderTimer(); }
  if (target === 'nessie') renderChat();
  if (target === 'missions') renderRewards();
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
  releaseAudio();
  researchController?.abort();
  researchController = null;
  thinking = false;
  $('web-lookup').checked = false;
  for (const id of ['task-input', 'chat-input', 'timer-status', 'arena-status']) {
    const control = $(id);
    if ('value' in control) control.value = '';
    else control.textContent = '';
  }
  signedIn = null;
  write(sessionKey, null);
  $('auth').close();
  location.hash = 'home';
  updateIdentity();
  navigate(true, true);
});

function lessonFor(subject, topic = Object.keys(topicCatalog[subject])[0], year = activeYear()) {
  if (subject === 'science' && topic === 'astronomy') return curriculum.science.lessons[bandFor(year)];
  const [title, foundation, extension, task, basic, applied] = topicCatalog[subject][topic];
  return [title, year < 7 ? foundation : extension, task, ...(year < 7 ? [basic] : [applied, basic])];
}
function activeLesson(subject = route) { return lessonFor(subject, currentTopic); }
function progressKey(kind, subject) {
  return [kind, subject, activeYear(), currentTopic === 'astronomy' ? null : currentTopic].filter(value => value !== null).join(':');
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
  const astronomy = subject === 'science' && currentTopic === 'astronomy';
  $('subject-year').textContent = yearName(activeYear());
  $('subject-title').textContent = info.name;
  $('subject-intro').textContent = topicCatalog[subject][currentTopic][0];
  $('topic-folders').replaceChildren(...Object.entries(topicCatalog[subject]).map(([id, [name]]) => {
    const link = element('a', name, 'folder');
    link.href = '#' + subject + '/' + id;
    if (id === currentTopic) link.setAttribute('aria-current', 'location');
    return link;
  }));
  $('visual-title').textContent = info.visual;
  $('science-lab').hidden = !astronomy;
  $('visual-card').hidden = astronomy;
  $('visual').replaceChildren();
  if (astronomy) loadSolarLab();
  else renderTopicModel(subject, currentTopic, band);
  formatLesson(subject);
  updateLessonButton();
  renderMaterialLibrary();
  renderQuiz();
}

function updateLessonButton() {
  const done = profile().completed[progressKey('lesson', route)];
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
  }
};

function renderTopicModel(subject, topic, band) {
  if (subject === 'science') { scienceModel(topic); return; }
  if (subject === 'django') {
    $('visual-title').textContent = 'Code walkthrough';
    $('visual').append(element('p', courseBuild[topic], 'course-build'));
    tabModel($('visual'), courseExamples[topic], ([label, code, description], output) => {
      const pre = element('pre');
      pre.append(element('code', code));
      const copy = action('Copy code', async () => {
        try { await navigator.clipboard.writeText(code); copy.textContent = 'Copied'; }
        catch {
          const range = document.createRange();
          range.selectNodeContents(pre);
          window.getSelection().removeAllRanges();
          window.getSelection().addRange(range);
          copy.textContent = 'Selected · copy with your keyboard';
        }
      });
      output.replaceChildren(element('h3', label), pre, copy, element('p', description));
    });
    return;
  }
  if (subject === 'math') {
    if (topic === 'algebra') { if (band >= 3) models.math(band); else algebraModel(); return; }
    if (topic === 'geometry') { models.math(1); return; }
    if (topic === 'calculus') { calculusModel(); return; }
    statisticsModel();
    return;
  }
  if (subject === 'english') {
    if (topic === 'literature') {
      tabModel($('visual'), [['Opening', 'A lantern flickers while Mira waits alone.'], ['Turning point', 'Mira lights the lantern so the lost hikers can find the path.'], ['Compare', 'The lantern shifts from a sign of uncertainty to a tool for helping others. What idea connects both scenes?']],
        ([title, detail], output) => output.replaceChildren(element('h3', title), element('p', detail)));
      return;
    }
    models.english({ creative: 1, grammar: band <= 1 ? 0 : 2, rhetoric: band < 4 ? 3 : 4 }[topic]);
    return;
  }
  if (subject === 'history') {
    const wars = [['1914 · First World War begins', 'An assassination triggered a crisis. Alliances and rivalries helped expand it.'], ['1939 · Second World War begins in Europe', 'Germany invaded Poland. Read accounts on both sides of the invasion to compare their perspectives.'], ['1945 · War ends', 'Official surrender documents describe terms. Personal letters reveal effects on families and communities.']];
    const entries = { ancient: historyEntries[1], wars, modern: historyEntries[4] }[topic];
    tabModel($('visual'), entries, ([title, detail], output) => output.replaceChildren(element('h3', title), element('p', detail)));
    return;
  }
  if (topic === 'people') {
    tabModel($('visual'), [['River delta', 'Fertile soil and water transport support farming. Flooding is a recurring risk.'], ['Port city', 'A sheltered port connects traders to overseas routes. Dependence on major routes can increase vulnerability when they change.'], ['Mountain town', 'Tourism and nearby resources can create jobs. Steep slopes make transport expensive.']],
      ([title, detail], output) => output.replaceChildren(element('h3', title), element('p', detail)));
  } else models.geography(topic === 'landforms' ? Math.max(3, band) : Math.max(1, band));
}

function modelCanvas(label) {
  const canvas = document.createElement('canvas');
  canvas.width = 680;
  canvas.height = 300;
  canvas.className = 'graph';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  return [canvas, canvas.getContext('2d')];
}
function algebraModel() {
  const [label, slider] = makeSlider('Unknown number', 0, 10, 3);
  const [addLabel, add] = makeSlider('Add', 1, 8, 2);
  const display = element('p', '', 'model-readout');
  display.setAttribute('aria-live', 'polite');
  const boxes = element('div', undefined, 'equation-model');
  const draw = () => {
    const hidden = Number(slider.value), extra = Number(add.value);
    boxes.replaceChildren(...Array.from({ length: hidden + extra }, (_, i) => element('span', i < hidden ? '●' : '+', i < hidden ? 'unknown' : 'known')));
    display.textContent = 'x + ' + extra + ' = ' + (hidden + extra) + '. Subtract ' + extra + ' from both sides to get x = ' + hidden + '.';
  };
  slider.addEventListener('input', draw);
  add.addEventListener('input', draw);
  $('visual').append(label, addLabel, boxes, display);
  draw();
}
function statisticsModel() {
  const [label, input] = makeSlider('Last measurement', 2, 20, 6);
  const output = element('p', '', 'model-readout');
  const bars = element('div', undefined, 'stat-bars');
  $('visual').append(label, bars, output);
  const draw = () => {
    const numbers = [2, 4, 6, Number(input.value), 8];
    const ordered = [...numbers].sort((a, b) => a - b);
    bars.replaceChildren(...numbers.map(value => {
      const bar = element('span', String(value));
      bar.style.setProperty('--bar', value * 5 + '%');
      return bar;
    }));
    output.textContent = 'Mean ' + (numbers.reduce((a, b) => a + b, 0) / numbers.length).toFixed(1) + ' · Median ' + ordered[2];
  };
  input.addEventListener('input', draw);
  draw();
}
function calculusModel() {
  const [label, input] = makeSlider('x (radians)', -3.14, 3.14, 0, .01);
  const [canvas, ctx] = modelCanvas('Sine curve with a movable tangent line.');
  const output = element('p', '', 'model-readout');
  $('visual').append(label, canvas, output);
  const draw = () => {
    const x = Number(input.value), y = Math.sin(x), slope = Math.cos(x);
    ctx.clearRect(0, 0, 680, 300);
    ctx.strokeStyle = '#8791ad';
    ctx.beginPath(); ctx.moveTo(20, 150); ctx.lineTo(660, 150); ctx.moveTo(340, 20); ctx.lineTo(340, 280); ctx.stroke();
    ctx.strokeStyle = '#5b45ce';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let pixel = 0; pixel <= 680; pixel += 2) ctx[pixel === 0 ? 'moveTo' : 'lineTo'](pixel, 150 - 82 * Math.sin((pixel - 340) / 85));
    ctx.stroke();
    ctx.strokeStyle = '#bd673c';
    ctx.beginPath();
    ctx.moveTo(340 + 85 * (x - 1), 150 - 82 * (y - slope));
    ctx.lineTo(340 + 85 * (x + 1), 150 - 82 * (y + slope));
    ctx.stroke();
    output.textContent = 'At x = ' + x.toFixed(2) + ', the tangent slope is ' + slope.toFixed(2) + '.';
  };
  input.addEventListener('input', draw);
  draw();
}
function scienceModel(topic) {
  const labels = { physics: 'Force and motion', chemistry: 'Particle state', biology: 'Photosynthesis and light', earth: 'Runoff and erosion' };
  $('visual-title').textContent = labels[topic];
  const [canvas, ctx] = modelCanvas(labels[topic] + ' model. Use the slider and read the result below.');
  const output = element('p', '', 'model-readout');
  output.setAttribute('aria-live', 'polite');
  const [label, input] = makeSlider({ physics: 'Force (newtons)', chemistry: 'Temperature (model units)', biology: 'Light intensity', earth: 'Plant cover (%)' }[topic], 0, 100, 40);
  const [massLabel, massInput] = makeSlider('Mass (kg)', 1, 10, 4);
  const controls = element('div', undefined, 'model-controls');
  controls.append(label);
  if (topic === 'physics') controls.append(massLabel);
  $('visual').append(controls, canvas, output);

  function dot(x, y, r, paint) {
    ctx.fillStyle = paint;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }
  function draw() {
    const value = Number(input.value);
    ctx.clearRect(0, 0, 680, 300);
    ctx.fillStyle = '#18223b';
    ctx.font = '18px system-ui';
    if (topic === 'physics') {
      const mass = Number(massInput.value), studentAcceleration = value / mass, referenceAcceleration = value / 10;
      const positions = [studentAcceleration, referenceAcceleration];
      for (let i = 0; i < 2; i++) {
        const y = 100 + i * 100;
        ctx.fillStyle = '#6e7894'; ctx.fillRect(70, y + 28, 550, 3);
        ctx.fillStyle = i ? '#a0744c' : '#6851cf';
        ctx.fillRect(70 + positions[i] * 5, y, 38, 27);
      }
      output.textContent = 'Acceleration: ' + studentAcceleration.toFixed(1) + ' m/s² at ' + mass + ' kg; ' + referenceAcceleration.toFixed(1) + ' m/s² for the 10 kg reference.';
    } else if (topic === 'chemistry') {
      const phase = value < 30 ? 'Solid' : value < 65 ? 'Liquid' : 'Gas';
      const spread = phase === 'Solid' ? .28 : phase === 'Liquid' ? .58 : 1;
      for (let i = 0; i < 35; i++) {
        const column = i % 7, row = Math.floor(i / 7);
        const variation = phase === 'Solid' ? 0 : Math.sin(i * 4 + value / 9) * (phase === 'Liquid' ? 10 : 24);
        dot(340 + (column - 3) * 68 * spread + variation, 150 + (row - 2) * 48 * spread + variation * .6, 8, '#6651c7');
      }
      output.textContent = phase + ' in this simplified model · Particle motion grows as the temperature rises.';
    } else if (topic === 'biology') {
      ctx.strokeStyle = '#4a846e';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(65, 250); ctx.lineTo(65, 30); ctx.moveTo(65, 250); ctx.lineTo(620, 250); ctx.stroke();
      ctx.strokeStyle = '#6752d0';
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) ctx[i === 0 ? 'moveTo' : 'lineTo'](65 + 5.5 * i, 250 - 187 * (1 - Math.exp(-i / 31)));
      ctx.stroke();
      const rate = 1 - Math.exp(-value / 31);
      dot(65 + 5.5 * value, 250 - 187 * rate, 8, '#b45b16');
      output.textContent = 'Relative photosynthesis rate ' + Math.round(rate * 100) + '% in the model. The curve levels off as another input becomes limiting.';
    } else {
      const runoff = 90 - value * .69;
      ctx.fillStyle = '#9d7050';
      ctx.beginPath(); ctx.moveTo(40, 80); ctx.lineTo(645, 229); ctx.lineTo(645, 270); ctx.lineTo(40, 270); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#42846b';
      for (let i = 0; i < Math.floor(value / 4); i++) ctx.fillRect(48 + i * 23, 73 + i * 5.8, 4, 14);
      ctx.fillStyle = '#4399c9';
      ctx.fillRect(265, 237, runoff * 3.8, 14);
      output.textContent = 'Modelled runoff index ' + Math.round(runoff) + ' at ' + value + '% vegetation cover.';
    }
  }
  for (const control of [input, massInput]) control.addEventListener('input', draw);
  draw();
}

const materials = () => profile().materials ||= [];
const folderMaterials = (subject, topic) => materials().filter(note => note.subject === subject && note.topic === topic);

function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (!quoted && (char === ',' || char === '\n')) {
      row.push(cell.trim());
      cell = '';
      if (char === '\n') { rows.push(row); row = []; }
    } else if (char !== '\r') cell += char;
  }
  if (quoted) throw Error('A quoted CSV cell is missing its closing quotation mark.');
  if (cell || row.length) rows.push([...row, cell.trim()]);
  const [headers = [], ...records] = rows;
  if (!records.length) return headers.join(': ');
  if (headers.length === 2 && /term|word|concept|question/i.test(headers[0])) {
    return records.filter(([label, value]) => label && value).map(([label, value]) => label + ': ' + value).join('\n');
  }
  return records.map(record => record.filter(Boolean).map(value => value.trim()).join(' — ')).join('\n');
}
function normalizeImport(text, extension) {
  const clean = text.replace(/^\uFEFF/, '');
  if (extension === 'csv') return parseCSV(clean);
  if (extension !== 'json') return clean;
  const rows = [];
  function visit(node, key = '', depth = 0) {
    if (depth > 16) throw Error('The JSON is nested too deeply to import.');
    if (Array.isArray(node)) node.forEach(item => visit(item, key, depth + 1));
    else if (node && typeof node === 'object') {
      if (typeof node.term === 'string' && typeof node.definition === 'string') rows.push(node.term + ': ' + node.definition);
      else Object.entries(node).forEach(([name, value]) => visit(value, name, depth + 1));
    } else if (node !== null) rows.push((key ? key + ': ' : '') + String(node));
  }
  try { visit(JSON.parse(clean)); }
  catch (error) {
    if (error instanceof SyntaxError) throw Error('This file is not valid JSON.');
    throw error;
  }
  return rows.join('\n');
}
function studyFacts(note) {
  const rows = note.text.split(/\n+/).map(line => line.trim().replace(/^\s*(?:[-*#>]+|\d+[.)])\s+/, '').replace(/\*\*|__|`/g, '')).filter(Boolean);
  const facts = [];
  for (const line of rows) {
    const definition = line.match(/^(.{2,72}?)(?:\s*:\s+|\s+[—–]\s+|\s+(?:is defined as|refers to|means|is|are)\s+)(.{5,420})$/i);
    if (definition) facts.push({ term: definition[1], meaning: definition[2] });
    else {
      for (const sentence of line.split(/(?<=[.!?])\s+/).filter(value => value.length >= 12)) {
        const words = sentence.split(/\s+/);
        const length = Math.min(7, Math.max(2, Math.floor(words.length / 2)));
        if (words.length > length) facts.push({ term: words.slice(0, length).join(' '), meaning: words.slice(length).join(' '), cloze: true });
      }
    }
    if (facts.length >= 24) break;
  }
  return facts.slice(0, 24);
}
function importQuestions(subject, topic, year) {
  const notes = folderMaterials(subject, topic);
  const facts = notes.flatMap(studyFacts);
  const meaningSet = [...new Set(facts.map(fact => fact.meaning))];
  return facts.slice(0, year < 7 ? 1 : 2).map(({ term, meaning, cloze }) => {
    const distractors = meaningSet.filter(value => value !== meaning).slice(0, 3);
    if (!distractors.length) {
      return ['In your notes, what follows “' + term + '”?', meaning, 'The notes give no explanation.', 'The topic is only listed in a heading.', 'The notes say this term has no meaning.'];
    }
    const fillers = ['The notes provide no details.', 'The notes leave this term undefined.', 'The notes give only a heading for this term.'];
    for (const option of fillers) {
      if (distractors.length === 3) break;
      if (option !== meaning && !distractors.includes(option)) distractors.push(option);
    }
    return [(cloze ? 'Complete the line from your notes: ' : 'According to your notes, what explains ') + '“' + term + '”?', meaning, ...distractors];
  });
}
function renderMaterialLibrary() {
  const notes = folderMaterials(route, currentTopic);
  $('material-library').hidden = !notes.length;
  $('material-jump').hidden = !notes.length;
  $('material-list').replaceChildren(...notes.map(note => {
    const card = element('article', undefined, 'material-item');
    const facts = studyFacts(note);
    const summary = element('ul');
    for (const fact of facts.slice(0, activeYear() < 7 ? 2 : 4)) {
      summary.append(element('li', fact.term + (fact.cloze ? ' ' : ' — ') + fact.meaning));
    }
    card.append(element('h3', note.title), element('p', 'Summary from your notes'));
    card.append(facts.length ? summary : element('p', note.text.slice(0, 400)));
    for (const fact of facts.slice(0, activeYear() < 7 ? 3 : 6)) {
      const flashcard = document.createElement('details');
      flashcard.append(element('summary', (fact.cloze ? 'Finish: ' : 'Recall: ') + fact.term), element('p', fact.meaning));
      card.append(flashcard);
    }
    const original = document.createElement('details');
    original.append(element('summary', 'Read original notes'), element('p', note.text, 'material-original'));
    const remove = action('Remove material', () => {
      profile().materials = materials().filter(candidate => candidate.id !== note.id);
      persist();
      renderMaterialLibrary();
      renderQuiz();
      $('import-subject').focus();
    });
    card.append(original, remove);
    return card;
  }));
}
function fillImportTopics(preferred) {
  const topics = Object.entries(topicCatalog[$('import-area').value]);
  $('import-topic').replaceChildren(...topics.map(([key, [name]]) => new Option(name, key)));
  if (topics.some(([key]) => key === preferred)) $('import-topic').value = preferred;
}
function openImport() {
  $('import-form').reset();
  $('import-status').textContent = '';
  $('import-area').value = subjects.includes(route) ? route : 'science';
  fillImportTopics(currentTopic);
  $('import-dialog').showModal();
}
$('import-area').replaceChildren(...subjects.map(id => new Option(curriculum[id].name, id)));
$('import-area').addEventListener('change', () => fillImportTopics());
$('import-home').addEventListener('click', openImport);
$('import-subject').addEventListener('click', openImport);
$('material-jump').addEventListener('click', () => $('material-heading').focus());
$('import-form').addEventListener('submit', async event => {
  event.preventDefault();
  const account = signedIn;
  const subject = $('import-area').value, topic = $('import-topic').value;
  const file = $('import-file').files[0];
  const pasted = $('import-text').value.trim();
  const title = $('import-name').value.trim() || file?.name || 'Pasted notes';
  const button = event.submitter || $('import-form').querySelector('[type="submit"]');
  if (button.disabled) return;
  button.disabled = true;
  try {
    if (!file && !pasted) throw Error('Attach a file or paste some notes.');
    if (file && pasted) throw Error('Choose a file or pasted text for this import.');
    if ((file?.size || 0) > 60000 || new Blob([pasted]).size > 60000) throw Error('Use up to 60 KB per import.');
    const extension = file?.name.split('.').pop().toLowerCase();
    if (file && !['txt', 'md', 'json', 'csv'].includes(extension)) throw Error('Choose TXT, Markdown, JSON or CSV.');
    const text = (file ? normalizeImport(await file.text(), extension) : pasted).trim();
    if (!text || new Blob([text]).size > 60000) throw Error('Add non-empty study notes of up to 60 KB.');
    if (signedIn !== account || !$('import-dialog').open) return;
    if (materials().length >= 30) throw Error('Remove an older import before adding more than 30 materials.');
    const note = { id: Date.now() + '-' + randomBelow(1000000), subject, topic, title: title.slice(0, 100), text };
    const stored = Object.assign(Object.create(null), read(accountKey, {}));
    materials().push(note);
    stored[account] = accounts[account];
    try { localStorage.setItem(accountKey, JSON.stringify(stored)); }
    catch { materials().pop(); throw Error('Browser storage is full or unavailable. Try removing an older import.'); }
    $('import-dialog').close();
    location.hash = subject + '/' + topic;
    navigate(true, true);
    $('app-status').textContent = 'Study material saved.';
  } catch (error) { $('import-status').textContent = error.message; }
  finally { button.disabled = false; }
});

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
  quizQuestions = Array.from({ length: Math.min(source.length, currentTopic === 'astronomy' ? 5 : 2) }, (_, offset) => source[(year + offset) % source.length]).concat(importQuestions(route, currentTopic, year))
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
const tutorStop = new Set('what which where when who how why can could does do did tell about explain describe need help with from that this their them than and the was were are for will would you your into have has more some any give please between versus difference make define'.split(' '));
function terms(text) {
  return [...new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .filter(word => word.length > 2 && !tutorStop.has(word))
    .map(word => word.length > 4 ? word.replace(/s$/, '') : word))];
}
function rankedContext(prompt, records) {
  const query = terms(prompt);
  if (!query.length) return null;
  return records.map(record => {
    const title = new Set(terms(record.title));
    const content = new Set(terms(record.text));
    const matches = query.filter(word => title.has(word) || content.has(word));
    return { ...record, score: matches.length >= Math.ceil(query.length * .55)
      ? matches.reduce((score, word) => score + (title.has(word) ? 3 : 1), 0) : 0 };
  }).filter(record => record.score > 0).sort((a, b) => b.score - a.score)[0] || null;
}
function tutorContext(prompt, account, subject, year) {
  const imported = (account.materials || []).flatMap(note => studyFacts(note).map(fact => ({
    title: note.title + ' ' + fact.term,
    text: fact.term + (fact.cloze ? ' ' : ' — ') + fact.meaning,
    source: 'Your imported notes · ' + note.title,
    subject: note.subject
  })));
  const note = rankedContext(prompt, imported.filter(record => record.subject === subject)) || rankedContext(prompt, imported);
  if (note) return note;
  const builtIn = Object.entries(topicCatalog[subject]).map(([id]) => {
    const [title, text, task] = lessonFor(subject, id, year);
    return { title, text, task, source: 'Nexora curriculum · ' + title };
  });
  const selected = rankedContext(prompt, builtIn);
  if (selected) return selected;
  const topic = tutorTopics[subject].find(([keyword]) => keyword.test(prompt.toLowerCase()));
  if (!topic) return null;
  const options = topic[1];
  return { text: options[Math.min(bandFor(year), options.length - 1)], source: 'Nexora subject knowledge · ' + curriculum[subject].name };
}
async function wikipediaLookup(prompt, signal) {
  const params = new URLSearchParams({
    action: 'query', generator: 'search', gsrsearch: prompt.slice(0, 200), gsrlimit: '3', gsrnamespace: '0',
    prop: 'extracts', exintro: '1', explaintext: '1', exsentences: '3', exlimit: 'max',
    format: 'json', formatversion: '2', origin: '*'
  });
  const response = await fetch('https://en.wikipedia.org/w/api.php?' + params, { credentials: 'omit', signal });
  if (!response.ok) throw Error('Lookup is unavailable.');
  const data = await response.json();
  const pages = (data.query?.pages || []).filter(page => page.extract && Number.isInteger(page.pageid)).sort((a, b) => a.index - b.index);
  const page = pages[0];
  return page ? {
    title: page.title, text: page.extract.trim(), source: 'Live web research · Wikipedia · ' + page.title,
    url: 'https://en.wikipedia.org/?curid=' + page.pageid
  } : null;
}
function structuredReply(context, prompt, year, turn) {
  const sentences = context.text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const explanation = (year < 7 ? sentences.slice(0, year < 3 ? 1 : 2) : sentences).join(' ');
  const practice = context.task || yearlyPractice[year];
  const isHint = /hint|clue|stuck/i.test(prompt);
  return {
    text: yearName(year) + '\n1. ' + (isHint ? 'Start with this clue: ' : 'Start here: ') + explanation +
      '\n2. ' + (turn % 2 ? 'Put it into practice: ' : 'Check your understanding: ') + practice +
      (year >= 7 ? '\n3. ' + (context.url ? 'Check the cited article for context and compare it with another source.' : 'Explain how the example supports the main idea.') : ''),
    source: context.source, url: context.url
  };
}
let thinking = false;
let researchController = null;
function renderChat() {
  if (!profile()) return;
  for (const button of $('tutor-subjects').children) button.setAttribute('aria-pressed', button.dataset.subject === tutorSubject);
  const messages = profile().messages.filter(message => message.subject === tutorSubject);
  const log = $('chat-log');
  const nodes = messages.length
    ? messages.map(message => {
      const bubble = element('div', undefined, 'message ' + (message.student ? 'student' : 'nessie'));
      bubble.append(element('strong', message.student ? 'You' : 'Nessie'), element('p', message.text));
      if (message.source) {
        if (/^https:\/\/en\.wikipedia\.org\/\?curid=\d+$/.test(message.url || '')) {
          const link = element('a', message.source, 'message-source');
          Object.assign(link, { href: message.url, target: '_blank', rel: 'noopener noreferrer' });
          bubble.append(link);
        } else bubble.append(element('p', message.source, 'message-source'));
      }
      return bubble;
    })
    : [element('p', 'Hi! I’m Nessie. Ask me about your notes or a ' + curriculum[tutorSubject].name.toLowerCase() + ' topic.', 'message nessie')];
  log.replaceChildren(...nodes);
  log.scrollTop = log.scrollHeight;
  $('thinking').hidden = !thinking;
  $('chat-form').querySelector('button').disabled = thinking;
  for (const button of $('quick-prompts').children) button.disabled = thinking;
}
async function askNessie(text) {
  const prompt = text.trim();
  if (!prompt || thinking || !profile()) return;
  const key = signedIn, account = profile(), subject = tutorSubject, year = activeYear();
  const webAllowed = $('web-lookup').checked;
  const controller = new AbortController();
  researchController = controller;
  const minimum = new Promise(resolve => setTimeout(resolve, 1500 + randomBelow(800)));
  const timeout = setTimeout(() => controller.abort(), 2600);
  thinking = true;
  account.messages.push({ subject, student: true, text: prompt });
  track('ask');
  renderChat();
  let answer;
  try {
    const quick = /^(explain the lesson|give me a hint|make a study plan)$/i.test(prompt);
    let context = tutorContext(prompt, account, subject, year);
    if (!context && quick) {
      const [title, explanation, task, question] = lessonFor(subject, undefined, year);
      context = { text: /hint/i.test(prompt) ? question[0] + ' ' + explanation : explanation, task, source: 'Nexora curriculum · ' + title };
    }
    if (!context && webAllowed) {
      const search = prompt.replace(/^\s*(who|what|where|when)\s+(is|was|are|were)\s+/i, '').replace(/[?!.]+$/, '').trim();
      if (search) context = await wikipediaLookup(search, controller.signal);
    }
    answer = context && /^make a study plan$/i.test(prompt)
      ? {
          text: yearName(year) + '\n1. Review this idea: ' + context.text +
            '\n2. Try a model activity: ' + (context.task || yearlyPractice[year]) +
            '\n3. Close your notes and answer the folder’s quiz. Reopen the lesson and correct one mistake in your own words.',
          source: context.source
        }
      : context ? structuredReply(context, prompt, year, account.messages.length)
      : { text: webAllowed
        ? 'I couldn’t find a reliable match for that wording. Try a specific name, place, or concept.'
        : 'I couldn’t match that to your notes or lessons. Try a more specific term, import relevant notes, or enable Wikipedia lookup.', source: 'No matching source' };
  } catch {
    answer = { text: 'Wikipedia didn’t return a result in time. Try again, or ask about an imported note or course topic.', source: 'Web lookup unavailable' };
  } finally {
    clearTimeout(timeout);
    await minimum;
    if (researchController === controller) {
      researchController = null;
      thinking = false;
      if (signedIn === key) {
        const current = profile();
        current.messages.push({ subject, student: false, ...answer });
        if (current.messages.length > 120) current.messages.splice(0, current.messages.length - 120);
        persist();
        if (route === 'nessie') renderChat();
      }
    }
  }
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
  renderArena();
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
const moves = ['Rock', 'Paper', 'Scissors'];
let arenaTimer;
function renderArena() {
  clearTimeout(arenaTimer);
  const user = profile();
  if (!user || route !== 'missions') return;
  const round = user.arena;
  const remaining = round ? Math.max(0, Math.ceil((round.revealAt - Date.now()) / 1000)) : 0;
  const visibleCoins = user.coins - (remaining && round.outcome === 0 ? 100 : 0);
  const visibleEggs = user.eggs - (remaining && round.outcome === 1 ? 1 : 0);
  $('wallet').textContent = visibleCoins + ' Coins · ' + visibleEggs + ' unhatched ' + (visibleEggs === 1 ? 'egg' : 'eggs');
  $('hatch').disabled = !visibleEggs || user.pets.length === pets.length;
  for (const button of $('arena-moves').children) button.disabled = remaining > 0 || user.coins < 100;
  $('arena-status').classList.toggle('countdown', remaining > 0);
  if (!round) $('arena-status').textContent = 'Choose your move to play.';
  else if (remaining) {
    $('arena-status').textContent = 'You chose ' + moves[round.you] + '. Nexora reveals in ' + remaining + '…';
    arenaTimer = setTimeout(renderArena, Math.max(35, (round.revealAt - Date.now()) % 1000 + 30));
  } else {
    const result = ['Draw! Your 100 Coins were refunded.', 'You win a Mystery Egg!', 'Bad luck! Try again.'][round.outcome];
    $('arena-status').textContent = 'You: ' + moves[round.you] + ' · Nexora: ' + moves[round.opponent] + '. ' + result;
  }
}
async function playArena(you) {
  const key = signedIn;
  const settle = () => {
    if (signedIn !== key) return;
    const saved = read(accountKey, {})[key];
    if (saved) accounts[key] = saved;
    const user = profile();
    if (!user || user.coins < 100 || user.arena?.revealAt > Date.now()) return;
    const opponent = randomBelow(3);
    const outcome = (you - opponent + 3) % 3;
    user.coins -= 100;
    if (outcome === 0) user.coins += 100;
    if (outcome === 1) user.eggs++;
    user.arena = { you, opponent, outcome, revealAt: Date.now() + 3000 };
    persist();
    renderRewards();
  };
  if (navigator.locks) await navigator.locks.request('nexora-arena-' + key, settle);
  else settle();
}
for (const [index, button] of [...$('arena-moves').children].entries()) button.addEventListener('click', () => playArena(index));
$('hatch').addEventListener('click', () => {
  const user = profile();
  const available = pets.map((_, index) => index).filter(index => !user.pets.includes(index));
  const unrevealed = user.arena?.revealAt > Date.now() && user.arena.outcome === 1 ? 1 : 0;
  if (user.eggs <= unrevealed || !available.length) return;
  const next = available[randomBelow(available.length)];
  user.eggs--;
  user.pets.push(next);
  persist();
  $('app-status').textContent = 'Your egg hatched into ' + pets[next].name + '!';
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
    if (route === 'missions') renderRewards();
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

const soundscapes = [
  { duration: 3.7, roots: [[45, 52, 55, 60], [41, 48, 52, 55], [48, 55, 59, 64], [43, 50, 53, 59]], color: 840, ambience: 0.018, piano: .29, swell: .04 },
  { duration: 4.2, roots: [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 57, 62]], color: 980, ambience: .05, piano: .25, swell: .03 },
  { duration: 5.4, roots: [[43, 50, 55, 59], [40, 47, 52, 55], [36, 43, 48, 52], [38, 45, 50, 57]], color: 680, ambience: .012, piano: .06, swell: .17 },
  { duration: 3.35, roots: [[46, 53, 57, 62], [43, 50, 53, 58], [48, 55, 58, 65], [41, 48, 55, 57]], color: 950, ambience: .038, piano: .19, swell: .025 },
  { duration: 5.7, roots: [[45, 52, 60, 64], [41, 48, 55, 60], [48, 55, 59, 67], [43, 50, 57, 62]], color: 1120, ambience: .018, piano: .095, swell: .13 }
];
const uploadedAudio = $('audio-file');
let audio, master, trackBus, scheduleTimer, customUrl;
let musicPlaying = false, audioBusy = false, activeMusic = '';
let audioRevision = 0;
const volume = () => Number($('volume').value);
function updateMusic() {
  $('music-toggle').textContent = musicPlaying ? 'Pause' : 'Play';
  uploadedAudio.volume = volume();
  if (master) master.gain.setTargetAtTime(musicPlaying && activeMusic === 'curated' ? volume() * .72 : 0, audio.currentTime, .065);
}
function stopCurated() {
  clearInterval(scheduleTimer);
  scheduleTimer = null;
  if (trackBus) {
    const oldBus = trackBus;
    oldBus.gain.setTargetAtTime(0, audio.currentTime, .045);
    setTimeout(() => {
      try { oldBus.ambience.stop(); } catch { /* already stopped */ }
      oldBus.disconnect();
    }, 260);
    trackBus = null;
  }
}
function pauseMusic() {
  audioRevision++;
  uploadedAudio.pause();
  musicPlaying = false;
  stopCurated();
  activeMusic = '';
  updateMusic();
}
function releaseAudio() {
  pauseMusic();
  if (!customUrl) return;
  uploadedAudio.removeAttribute('src');
  uploadedAudio.load();
  URL.revokeObjectURL(customUrl);
  customUrl = null;
  $('track').querySelector('[data-custom]')?.remove();
  $('custom-audio').value = '';
}
function ambientNoise(amount, output, isRain) {
  const count = audio.sampleRate * 9;
  const buffer = audio.createBuffer(1, count, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  let soft = 0;
  for (let i = 0; i < count; i++) {
    const random = Math.random() * 2 - 1;
    soft = .92 * soft + .08 * random;
    const hiss = isRain ? soft + random * .09 : soft * (0.83 + .17 * Math.sin(i / 1800));
    samples[i] = hiss * Math.min(1, i / 640, (count - i - 1) / 640);
  }
  const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = isRain ? 1300 : 780;
  gain.gain.value = amount;
  source.connect(filter).connect(gain).connect(output);
  source.start();
  return source;
}
function warmNote(note, time, duration, intensity, output, pad) {
  if (!intensity) return;
  const frequency = 440 * 2 ** ((note - 69) / 12);
  const envelope = audio.createGain();
  const attack = pad ? .72 : .065;
  envelope.gain.setValueAtTime(.0001, time);
  envelope.gain.exponentialRampToValueAtTime(intensity, time + attack);
  envelope.gain.exponentialRampToValueAtTime(intensity * (pad ? .65 : .22), time + duration * .58);
  envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
  envelope.connect(output);
  const components = [];
  for (const [ratio, amount] of [[1, 1], [2, pad ? .10 : .21], [3, pad ? .025 : .06]]) {
    const oscillator = audio.createOscillator(), harmonic = audio.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency * ratio;
    harmonic.gain.value = amount;
    oscillator.connect(harmonic).connect(envelope);
    oscillator.start(time);
    oscillator.stop(time + duration + .04);
    components.push([oscillator, harmonic]);
  }
  components[0][0].onended = () => {
    for (const [oscillator, harmonic] of components) { oscillator.disconnect(); harmonic.disconnect(); }
    envelope.disconnect();
  };
}
function buildTrack() {
  stopCurated();
  const index = Math.max(0, Math.min(4, $('track').selectedIndex));
  const mix = soundscapes[index];
  const filter = audio.createBiquadFilter(), bus = audio.createGain();
  filter.type = 'lowpass';
  filter.frequency.value = mix.color;
  filter.Q.value = .25;
  bus.gain.setValueAtTime(.0001, audio.currentTime);
  bus.gain.linearRampToValueAtTime(1, audio.currentTime + .45);
  filter.connect(bus).connect(master);
  bus.ambience = ambientNoise(mix.ambience, bus, index === 1 || index === 3);
  trackBus = bus;
  let next = audio.currentTime + .10, chord = 0;
  const schedule = () => {
    if (trackBus !== bus) return;
    next = Math.max(next, audio.currentTime + .04);
    while (next < audio.currentTime + 1.2) {
      const notes = mix.roots[chord++ % mix.roots.length];
      notes.forEach((note, i) => {
        warmNote(note, next + i * .12, mix.duration * .9, mix.piano / (i + 2), filter, false);
        warmNote(note - (i === 0 ? 12 : 0), next + i * .025, mix.duration * 1.14, mix.swell / (i + 2), filter, true);
      });
      next += mix.duration;
    }
  };
  schedule();
  scheduleTimer = setInterval(schedule, 320);
}
$('music-toggle').addEventListener('click', async () => {
  if (musicPlaying) { pauseMusic(); return; }
  if (audioBusy) return;
  const revision = ++audioRevision;
  const button = $('music-toggle');
  button.disabled = audioBusy = true;
  $('music-status').textContent = '';
  try {
    if ($('track').value === 'custom') {
      uploadedAudio.volume = volume();
      await uploadedAudio.play();
      if (revision !== audioRevision || !profile()) { uploadedAudio.pause(); return; }
      activeMusic = 'custom';
    } else {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        master = audio.createGain();
        master.gain.value = 0;
        master.connect(audio.destination);
      }
      await audio.resume();
      if (revision !== audioRevision || !profile()) return;
      activeMusic = 'curated';
      buildTrack();
    }
    musicPlaying = true;
    updateMusic();
  } catch {
    if (revision === audioRevision) $('music-status').textContent = 'Audio could not play. Check the file or choose a curated track.';
  } finally {
    button.disabled = audioBusy = false;
  }
});
$('volume').addEventListener('input', updateMusic);
$('track').addEventListener('change', () => {
  if (activeMusic === 'curated' && $('track').value !== 'custom') buildTrack();
  else if (musicPlaying) pauseMusic();
  $('music-status').textContent = '';
});
$('custom-audio').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!/\.(mp3|wav|ogg)$/i.test(file.name)) {
    $('music-status').textContent = 'Choose an MP3, WAV, or OGG file.';
    event.target.value = '';
    return;
  }
  releaseAudio();
  customUrl = URL.createObjectURL(file);
  uploadedAudio.src = customUrl;
  const option = new Option(file.name, 'custom');
  option.dataset.custom = '';
  $('track').append(option);
  $('track').value = 'custom';
  $('music-status').textContent = 'Ready to play ' + file.name + '.';
});
uploadedAudio.addEventListener('ended', pauseMusic);

window.addEventListener('storage', event => {
  if (event.key === accountKey && route === 'leaderboard') renderRanking();
  if (event.key === accountKey && $('auth').open) checkUsername();
});
updateIdentity();
navigate();
