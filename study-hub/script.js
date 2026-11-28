'use strict';

// Public deployment of the standalone Solar System Explorer.
const SOLAR_SYSTEM_URL = 'https://my-solar-system-umber.vercel.app/';

const $ = id => document.getElementById(id);
const subjects = Object.keys(curriculum);
const views = [...document.querySelectorAll('.view')];
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { $('app-status').textContent = 'Browser storage unavailable. Changes will last for this session.'; }
}
const accounts = Object.assign(Object.create(null), read(accountKey, {}));
let signedIn = read(sessionKey, null);
let route = null;
let currentTopic = null;
let tutorSubject = 'science';
let quizQuestions = [];
const yearName = year => year === 0 ? 'Kindergarten' : 'Year ' + year;
const profile = () => accounts[signedIn]?.profile;
const activeYear = () => profile()?.year ?? Number($('year').value);
const bandFor = year => year < 3 ? 0 : year < 5 ? 1 : year < 7 ? 2 : year < 10 ? 3 : 4;
const level = xp => Math.floor(xp / 100) + 1;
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
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const iconPaths = {
  home: '<path d="m3 11 9-7 9 7v9H3z M9 20v-6h6v6"/>',
  nessie: '<path d="M3 5h18v11H9l-5 4v-4H3z M8 10h.01m4 0h.01m4 0h.01"/>',
  missions: '<path d="m12 2 9 4v6c0 4-5 7-9 10-4-3-9-6-9-10V6z M12 7l1.4 2.8 3.1.5-2.2 2.2.5 3.1-2.8-1.5-2.8 1.5.5-3.1-2.2-2.2 3.1-.5z"/>',
  leaderboard: '<path d="M3 20v-7h5v7m1 0V8h6v12m1 0V4h5v16M2 20h20"/>',
  science: '<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-32 12 12)"/><path d="m20 4 .6 1.4L22 6l-1.4.6L20 8l-.6-1.4L18 6l1.4-.6z"/>',
  math: '<path d="M4 4v16h17M7 16c5-11 6 5 13-10 M4 9h2m3 11v-2m5 2v-2m5 2v-2"/>',
  english: '<path d="M3 6c4-1 6-1 9 1 3-2 5-2 9-1v13c-4-1-7 0-9 1-2-1-5-2-9-1z M12 7v13 M6 10h3m6 0h3M6 14h3m6 0h3"/>',
  history: '<path d="M3 9h18L12 4zM5 10v7m5-7v7m4-7v7m5-7v7M3 18h18v2H3z"/>',
  geography: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.5" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',
  django: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-13-4 16"/>',
  folders: '<path d="M3 6h7l3 3h8v10H3z M3 10h18"/>',
  year: '<path d="m3 9 9-5 9 5-9 5z M6 11v6c4 3 8 3 12 0v-6"/>',
  coins: '<ellipse cx="12" cy="8" rx="7" ry="4"/><path d="M5 8v4c0 2 3 4 7 4s7-2 7-4V8m-14 4v4c0 2 3 4 7 4s7-2 7-4v-4"/>',
  xp: '<path d="m13 3-7 11h5l-1 7 8-11h-5z"/>',
  streak: '<path d="M12 3c2 5-2 5 3 8 2-1 2-3 2-3 5 6 1 13-5 13S3 14 7 9c0 3 2 3 3 4 3-4 3-6 2-10z"/>'
};
const illustrations = {
  science: '<circle cx="145" cy="86" r="40" fill="currentColor" opacity=".16"/><circle cx="145" cy="86" r="36"/><ellipse cx="145" cy="86" rx="68" ry="24" transform="rotate(-23 145 86)"/><ellipse cx="145" cy="86" rx="96" ry="47" transform="rotate(-23 145 86)" opacity=".35"/><circle cx="205" cy="55" r="7" fill="currentColor"/>',
  math: '<path d="M65 127V29m0 98h146 M75 114c16-5 25-62 51-53s27 59 51 29l27-51" /><path opacity=".5" d="M83 115l35-77 46 77z M88 104h104M88 80h104M88 56h104 M101 38v83m31-83v83m31-83v83m31-83v83"/><circle cx="126" cy="61" r="5" fill="currentColor"/>',
  english: '<path d="M66 42c35-12 53-3 76 10 26-14 46-19 74-10v77c-30-12-53-1-74 8-22-11-50-18-76-7z M142 52v75"/><path opacity=".6" d="M81 62c19-3 32 1 47 8m-48 7c19-2 35 2 48 8m-48 6c16-1 31 3 48 9m27-31c15-7 29-9 45-8m-44 23c14-6 26-7 44-7m-44 23c16-6 31-7 46-7"/>',
  history: '<path d="m71 58 73-32 71 32z M76 122h135v10H76z M92 63v55m22-55v55m29-55v55m29-55v55m22-55v55"/><path opacity=".5" d="M88 111h112M105 54h78 M55 132h176 M82 68h120"/>',
  geography: '<circle cx="143" cy="79" r="53"/><ellipse cx="143" cy="79" rx="26" ry="53"/><path opacity=".52" d="M91 79h104m-95-27h86m-86 54h86m-43-80v106 M94 63l21 10 12-14 17 26 15-8 6 16 29-8"/><path d="m134 58 11 7 8-5 6 12-8 14-3 16-11 9-7-18 4-11-10-11z" fill="currentColor" opacity=".27"/>',
  django: '<rect x="64" y="39" width="150" height="82" rx="8"/><path d="M64 55h150m-95 18-19 13 19 13m38-26 19 13-19 13m-13-30-9 35"/><circle cx="76" cy="47" r="2" fill="currentColor"/><circle cx="84" cy="47" r="2" fill="currentColor"/>',
  missions: '<path d="m141 24 43 15v34c0 29-27 48-43 58-17-10-44-29-44-58V39z M141 43l8 18 20 3-14 14 3 20-17-9-18 9 4-20-15-14 20-3z"/><path opacity=".45" d="M52 58h26m-36 14h30m-16 14h21m124-28h27m-21 14h31m-41 14h22"/>',
  leaderboard: '<path d="M72 129V90h42v39m7 0V62h42v67m7 0V43h42v86 M61 129h162"/><path d="m183 19 4 8 9 1-7 6 2 8-8-4-8 4 2-8-7-6 9-1z" fill="currentColor" opacity=".65"/>'
};
function svgGraphic(contents, viewBox, attributes = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.innerHTML = contents;
  if (attributes) svg.setAttribute('class', attributes);
  return svg;
}
function iconFor(key, className = 'nav-icon') {
  return svgGraphic('<g fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round">' + (iconPaths[key] || iconPaths.science) + '</g>', '0 0 24 24', className);
}
function illustrationFor(key) {
  return svgGraphic('<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path opacity=".25" d="M43 79h191M143 15v132 M48 33h18m151 99h19M37 117h18m171-82h18"/>' +
    '<circle cx="143" cy="79" r="65" opacity=".27" stroke-dasharray="2 7"/>' + (illustrations[key] || illustrations.science) +
    '<path d="m227 47 0 10m-5-5h10M56 91v8m-4-4h8" opacity=".7"/></g>', '28 12 226 136');
}
function nessieGraphic() {
  return svgGraphic('<g fill="none" stroke="currentColor" opacity=".36"><circle cx="96" cy="85" r="69" stroke-dasharray="2 6"/><ellipse cx="96" cy="117" rx="75" ry="19" transform="rotate(-8 96 117)"/></g>' +
    '<g class="nessie-float"><path d="M31 112c14 3 20-14 38-13 11 0 20 2 26-5 9-10 1-24 5-40 4-15 13-26 30-26 18 0 29 14 29 26 0 14-11 19-26 20l-2 32c-2 27-34 41-63 32-16-5-30-15-37-26z" fill="#235a72" stroke="#9fffee" stroke-width="3"/><path d="M81 130c30-4 29-20 32-51 1-8 8-10 17-9l-2 39c-4 23-23 29-47 21z" fill="#66d5cb" opacity=".65"/><path d="M107 39l-5-13 14 5 8-12 9 10" fill="#8274ef" stroke="#b5a8ff" stroke-width="2"/><circle cx="137" cy="48" r="5" fill="#10162c"/><circle cx="139" cy="46" r="1.6" fill="white"/><path d="M143 61c4 1 8 0 12-3" fill="none" stroke="#13263d" stroke-width="2.3" stroke-linecap="round"/><circle cx="147" cy="55" r="3.1" fill="#ff8abd" opacity=".8"/><path d="M82 127q-6 13-16 20m38-16q-2 11-11 17" fill="none" stroke="#9fffee" stroke-width="3" stroke-linecap="round"/></g>' +
    '<g stroke="#f4c5ff" stroke-width="1.7"><path d="M39 46v13m-6-6h12M159 100v11m-5-5h10"/></g>', '0 0 190 160');
}
function orbitGraphic(index) {
  const sphere = 'orbit-sphere-' + index;
  const mist = 'orbit-mist-' + index;
  return svgGraphic('<defs><radialGradient id="' + sphere + '" cx="32%" cy="26%" r="80%"><stop stop-color="#e4fff9"/><stop offset=".21" stop-color="#8ffcdb"/><stop offset=".51" stop-color="#587df1"/><stop offset=".78" stop-color="#7540c8"/><stop offset="1" stop-color="#241547"/></radialGradient><radialGradient id="' + mist + '"><stop stop-color="#4e68e1" stop-opacity=".7"/><stop offset="1" stop-color="#4e68e1" stop-opacity="0"/></radialGradient></defs>' +
    '<circle cx="286" cy="173" r="176" fill="url(#' + mist + ')"/><g fill="none" stroke="currentColor">' +
    '<circle cx="285" cy="173" r="145" opacity=".35" stroke-dasharray="1 6"/><circle cx="285" cy="173" r="158" opacity=".2"/><circle cx="285" cy="173" r="119" opacity=".27"/><path d="M111 173h355m-180-171v335" opacity=".15"/>' +
    '<g class="orbit-tilt"><ellipse cx="285" cy="173" rx="165" ry="52" transform="rotate(-23 285 173)" opacity=".62"/><ellipse cx="285" cy="173" rx="185" ry="63" transform="rotate(-23 285 173)" opacity=".36"/><ellipse cx="285" cy="173" rx="133" ry="81" transform="rotate(38 285 173)" opacity=".44"/>' +
    '<circle cx="285" cy="173" r="82" fill="url(#' + sphere + ')" stroke="#b3dfff" stroke-opacity=".72"/><ellipse cx="285" cy="173" rx="82" ry="35" transform="rotate(-27 285 173)" opacity=".45"/><path d="M210 195c44 2 100-18 149-48m-132 80c50-5 92-22 123-44" stroke="#c7dfff" opacity=".46"/>' +
    '<path d="M123 214c82 16 211-19 325-116" stroke="#a9fbe6" opacity=".66"/><circle cx="434" cy="107" r="9" fill="#ffc676" stroke="#fff3c8"/><circle cx="146" cy="108" r="7" fill="#ffa9d8" stroke="#fff0fb"/><circle cx="417" cy="245" r="5" fill="#c6b0ff"/></g>' +
    '<path d="M102 68h17m-8-8v17M361 28h13m-7-6v13M448 237h16m-8-8v16M211 306h11m-5-6v11" opacity=".8"/></g>' +
    '<g fill="#e5f3ff"><circle cx="183" cy="28" r="2"/><circle cx="97" cy="161" r="2"/><circle cx="391" cy="61" r="2.2"/><circle cx="466" cy="167" r="1.7"/><circle cx="116" cy="264" r="1.6"/><circle cx="358" cy="303" r="2"/></g>',
    '65 0 420 340');
}
function initializeGraphics() {
  document.querySelectorAll('.hero-graphic').forEach((node, index) => node.append(orbitGraphic(index)));
  document.querySelectorAll('[data-art]').forEach(node => node.append(illustrationFor(node.dataset.art)));
  document.querySelectorAll('[data-preview]').forEach(node => {
    node.querySelector('.preview-art').append(node.dataset.preview === 'nessie' ? nessieGraphic() : illustrationFor(node.dataset.preview));
  });
  $('nessie-art').append(nessieGraphic());
  for (const link of document.querySelectorAll('.sidebar nav a')) link.prepend(iconFor(link.dataset.route));
  for (const nav of document.querySelectorAll('.sidebar nav')) {
    const indicator = element('div', undefined, 'dock-marker');
    indicator.setAttribute('aria-hidden', 'true');
    nav.prepend(indicator);
  }
}
function updateDock() {
  for (const nav of document.querySelectorAll('.sidebar nav')) {
    const indicator = nav.querySelector('.dock-marker');
    const link = nav.querySelector('[aria-current="page"]');
    indicator.classList.toggle('active', Boolean(link));
    if (!link) continue;
    const bounds = link.getBoundingClientRect();
    const area = nav.getBoundingClientRect();
    indicator.style.setProperty('--mark-x', bounds.left - area.left + 'px');
    indicator.style.setProperty('--mark-y', bounds.top - area.top + 'px');
    indicator.style.setProperty('--mark-w', bounds.width + 'px');
    indicator.style.setProperty('--mark-h', bounds.height + 'px');
  }
}
const statDefinitions = [
  ['Year', 'year'], ['Coins', 'coins'], ['XP', 'xp'], ['Level', 'leaderboard'], ['Streak', 'streak']
];
function setupBadges() {
  for (const [title, icon] of statDefinitions) {
    const badge = element('div', undefined, 'stat-badge');
    const ring = svgGraphic('<circle class="ring-track" cx="17" cy="17" r="14"/><circle class="ring-fill" cx="17" cy="17" r="14" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90 17 17)"/>', '0 0 34 34', 'stat-ring');
    const nested = iconFor(icon);
    nested.setAttribute('x', '8'); nested.setAttribute('y', '8');
    nested.setAttribute('width', '18'); nested.setAttribute('height', '18');
    ring.append(nested);
    const label = element('div');
    label.append(element('span', title, 'stat-label'), element('strong', '', 'stat-value'));
    badge.append(ring, label);
    $('stat-badges').append(badge);
  }
}
function studyStreak(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  if (!days?.[todayKey(date)]) date.setDate(date.getDate() - 1);
  let count = 0;
  while (days?.[todayKey(date)]) {
    count++;
    date.setDate(date.getDate() - 1);
  }
  return count;
}
function renderStatBadges(user) {
  const streak = studyStreak(user.daily);
  const metrics = [
    [yearName(user.year), (user.year + 1) / 13],
    [user.coins, Math.min(user.coins / 100, 1)],
    [user.xp, (user.xp % 100) / 100],
    [level(user.xp), (user.xp % 100) / 100],
    [streak + (streak === 1 ? ' day' : ' days'), Math.min(streak / 7, 1)]
  ];
  [...$('stat-badges').children].forEach((node, index) => {
    const [value, progress] = metrics[index];
    node.querySelector('.stat-value').textContent = value;
    node.querySelector('.ring-fill').style.strokeDashoffset = String(100 * (1 - progress));
  });
}
function progressStrip(value) {
  const track = element('span', undefined, 'progress-track');
  track.setAttribute('aria-hidden', 'true');
  const fill = element('span');
  fill.style.setProperty('--fraction', Math.max(0, Math.min(value, 1)));
  track.append(fill);
  return track;
}
function refreshVisuals(view) {
  view.classList.remove('arriving');
  void view.offsetWidth;
  if (!reducedMotion.matches) view.classList.add('arriving');
  updateDock();
  updateSpectrum();
}
let visualTransition;
function switchView(update) {
  if (!document.startViewTransition || reducedMotion.matches || document.visibilityState !== 'visible') {
    update();
    return;
  }
  visualTransition?.skipTransition();
  const transition = document.startViewTransition(update);
  visualTransition = transition;
  transition.finished.catch(() => {}).finally(() => {
    if (visualTransition === transition) visualTransition = null;
  });
}
function startStarlight() {
  const canvas = $('starlight'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  let width, height, last = -Infinity, frame = 0;
  const particles = Array.from({ length: 115 }, (_, index) => ({
    x: ((index * 53.71) % 113) / 113, y: ((index * 83.13) % 101) / 101,
    size: index % 19 === 0 ? 1.65 : .55 + index % 3 * .2,
    phase: index * 2.28, pace: 1 + index % 6
  }));
  const paint = (time = 0) => {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(({ x, y, size, phase, pace }, index) => {
      const px = (x * width + time * pace / 1200) % width;
      const py = y * height + Math.sin(time / 6000 + phase) * 4;
      ctx.globalAlpha = .22 + (Math.sin(time / 1250 + phase) + 1) * .22;
      ctx.fillStyle = ['#fff5df', '#a8ddff', '#ffc1e9'][index % 3];
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  };
  function step(time) {
    if (reducedMotion.matches || document.hidden) { frame = 0; return; }
    if (time - last > 33) { paint(time); last = time; }
    frame = requestAnimationFrame(step);
  }
  const sync = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (!document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(step);
    else paint();
  };
  const resize = () => {
    width = Math.max(1, innerWidth);
    height = Math.max(1, innerHeight);
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint();
  };
  resize();
  sync();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
}

function persist(key = signedIn) {
  if (!key || !accounts[key]) return;
  const stored = Object.assign(Object.create(null), read(accountKey, {}));
  stored[key] = accounts[key];
  write(accountKey, stored);
}
function updateIdentity() {
  const user = profile();
  $('auth-open').hidden = Boolean(user);
  $('signup-open').hidden = Boolean(user);
  $('account-name').hidden = !user;
  $('logout').hidden = !user;
  $('account-name').textContent = user ? accounts[signedIn].name : '';
  if (!user) return;
  $('year').value = user.year;
  $('home-title').textContent = 'Welcome, ' + accounts[signedIn].name;
  renderStatBadges(user);
  $('student-stats').textContent = yearName(user.year) + ' · ' + user.coins + ' Coins · ' + user.xp + ' XP · Level ' + level(user.xp);
}
function todayKey(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join('-');
}
function noteActivity(user, event, day = todayKey()) {
  user.totals[event] = (user.totals[event] || 0) + 1;
  const daily = user.daily[day] ||= {};
  daily[event] = (daily[event] || 0) + 1;
}
function track(event, day = todayKey()) {
  const user = profile();
  noteActivity(user, event, day);
  persist();
  renderStatBadges(user);
}
function studyXp(amount) {
  return amount * (pets[profile().equipped]?.buff === 'double' ? 2 : 1);
}

function navigate(focus = false, force = false) {
  const [requested, folder] = location.hash.slice(1).split('/');
  if (!profile() && ['nessie', 'missions', 'goals', 'leaderboard', ...subjects].includes(requested) &&
      dashboardPage(location.hash).hash) {
    // Replace the protected history entry so Back reaches the public dashboard.
    location.replace(accountPage('login', location.hash));
    return;
  }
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
  if (target === 'home') { updateIdentity(); renderTasks(); updateTimerMode(); renderTimer(); }
  if (target === 'nessie') renderChat();
  if (target === 'missions') renderRewards();
  if (target === 'leaderboard') renderRanking();
  if (focus && changed) {
    $(viewId).querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  refreshVisuals($(viewId));
}

for (let year = 0; year <= 12; year++) $('year').add(new Option(yearName(year), year));
$('year').value = profile()?.year ?? read('nexora.preview-year', 7);
$('year').addEventListener('change', () => {
  if (profile()) {
    profile().year = Number($('year').value);
    persist();
    updateIdentity();
  } else write('nexora.preview-year', activeYear());
  if (subjects.includes(route) || route === 'nessie') switchView(() => navigate(false, true));
});
for (const id of subjects) {
  const subject = curriculum[id];
  const nav = element('a');
  nav.href = '#' + id;
  nav.dataset.route = id;
  nav.append(element('span', subject.name));
  $('subjects-nav').append(nav);
  const card = element('a', undefined, 'card subject-tile');
  card.href = '#' + id;
  card.style.setProperty('--subject-color', subject.color);
  const art = element('span', undefined, 'tile-art');
  art.append(illustrationFor(id));
  const icon = element('span', undefined, 'subject-icon');
  icon.append(iconFor(id));
  card.append(art, icon, element('strong', subject.name), element('p', subject.short));
  $('subject-cards').append(card);
}
initializeGraphics();
setupBadges();
window.addEventListener('hashchange', () => switchView(() => navigate(true)));
window.addEventListener('resize', updateDock);
document.fonts?.ready.then(updateDock);
startStarlight();
for (const [key, name] of themes) {
  const button = action(name, () => selectTheme(key), 'theme-swatch');
  button.dataset.themeOption = key;
  $('themes').append(button);
}
function selectTheme(key) {
  if (!themes.some(([id]) => id === key)) key = 'daylight';
  document.documentElement.dataset.theme = key;
  const current = document.querySelector('.sky.active');
  if (current?.dataset.sky !== key) {
    const next = document.querySelector('.sky:not(.active)');
    next.dataset.sky = key;
    current?.classList.remove('active');
    next.classList.add('active');
  }
  for (const button of $('themes').children) button.setAttribute('aria-pressed', button.dataset.themeOption === key);
  write('nexora.theme', key);
  updateDock();
}
selectTheme(read('nexora.theme', 'daylight'));
$('settings-open').addEventListener('click', () => $('settings').showModal());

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
  location.hash = 'home';
  updateIdentity();
  navigate(true, true);
});

function lessonFor(subject, topic = Object.keys(topicCatalog[subject])[0], year = activeYear()) {
  if (subject === 'science' && topic === 'astronomy') return curriculum.science.lessons[bandFor(year)];
  const [title, foundation, extension, task, basic, applied] = topicCatalog[subject][topic];
  return [title, year < 7 ? foundation : extension, task, ...(year < 7 ? [basic] : [applied, basic])];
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
let jumpToSimulator = false;

function focusSimulator() {
  const lab = $('science-lab');
  lab.focus({ preventScroll: true });
  lab.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
}

$('simulator-jump').addEventListener('click', () => {
  if (route === 'science' && currentTopic === 'astronomy') focusSimulator();
  else {
    jumpToSimulator = true;
    location.hash = 'science/astronomy';
  }
});
$('science-tutor').addEventListener('click', () => {
  tutorSubject = 'science';
  location.hash = 'nessie';
});

function renderSubject(subject) {
  const band = bandFor(activeYear());
  const info = curriculum[subject];
  const science = subject === 'science';
  const astronomy = science && currentTopic === 'astronomy';
  $('subject').classList.toggle('science-page', science);
  for (const id of ['science-headline', 'science-description', 'science-tutor', 'science-overview']) $(id).hidden = !science;
  $('subject-year').textContent = yearName(activeYear());
  $('subject-title').textContent = info.name;
  $('subject-art').replaceChildren(illustrationFor(subject));
  $('subject-art').parentElement.style.setProperty('--subject-ink', 'color-mix(in srgb,' + info.color + ' 62%, #fff)');
  $('topic-folders').style.setProperty('--folder-color', info.color);
  $('subject-intro').textContent = topicCatalog[subject][currentTopic][0];
  updateFolderLinks(subject);
  $('visual-title').textContent = info.visual;
  $('science-lab').hidden = !astronomy;
  $('visual-card').hidden = astronomy;
  $('visual').replaceChildren();
  if (astronomy) {
    loadSolarLab();
    if (jumpToSimulator) {
      jumpToSimulator = false;
      requestAnimationFrame(() => {
        if (route === 'science' && currentTopic === 'astronomy') focusSimulator();
      });
    }
  } else renderTopicModel(subject, currentTopic, band);
  renderMaterialLibrary();
  renderCourse();
}

function updateFolderLinks(subject) {
  $('topic-folders').replaceChildren(...Object.entries(topicCatalog[subject]).map(([id, [name]]) => {
    const link = element('a', name, 'folder');
    link.href = '#' + subject + '/' + id;
    link.prepend(iconFor('folders'));
    const done = passedLessonCount(courseRecord(subject, id));
    const details = element('span', undefined, 'folder-details');
    details.append(element('span', done + ' / 10 lessons completed', 'folder-progress-label'), progressStrip(done / 10));
    link.append(details);
    if (id === currentTopic) link.setAttribute('aria-current', 'location');
    return link;
  }));
}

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
const selectedCourseItems = new Map();
const lessonsPerCourse = 10;
const passMark = 4;

function courseKey(subject = route, topic = currentTopic) {
  return [activeYear(), subject, topic].join('/');
}
function courseRecord(subject = route, topic = currentTopic, create = false) {
  const user = profile();
  const key = courseKey(subject, topic);
  if (!create) return user.courses?.[key];
  const courses = user.courses ||= {};
  return courses[key] ||= { lessons: {} };
}
function passedLessonCount(record) {
  return Object.values(record?.lessons || {}).filter(entry => entry.passed).length;
}
function unlockedLesson(record) {
  let index = 0;
  while (index < lessonsPerCourse && record?.lessons[index]?.passed) index++;
  return index;
}
function courseItem() {
  const key = signedIn + ':' + courseKey();
  const next = unlockedLesson(courseRecord());
  const selection = selectedCourseItems.get(key);
  if (next === lessonsPerCourse && selection === 'capstone') return selection;
  if (Number.isInteger(selection) && selection <= next) return selection;
  return Math.min(next, lessonsPerCourse - 1);
}
function selectCourseItem(item) {
  const next = unlockedLesson(courseRecord());
  if (item === 'capstone' ? next !== lessonsPerCourse : !Number.isInteger(item) || item < 0 || item > next || item >= lessonsPerCourse) return;
  selectedCourseItems.set(signedIn + ':' + courseKey(), item);
  renderCourse();
  $('coursework-title').focus();
}
function renderSyllabus() {
  const record = courseRecord();
  const next = unlockedLesson(record);
  const done = passedLessonCount(record);
  const selected = courseItem();
  const stamp = element('span', done + ' / 10 lessons completed · ' + yearName(activeYear()));
  $('course-progress').replaceChildren(stamp, progressStrip(done / lessonsPerCourse));
  $('lesson-list').replaceChildren(...syllabuses[currentTopic].lessons.map(({ term }, index) => {
    const attempt = record?.lessons[index];
    const item = element('li');
    const button = action('Lesson ' + (index + 1) + ' · ' + term, () => selectCourseItem(index));
    button.disabled = index > next;
    button.setAttribute('aria-current', index === selected ? 'step' : 'false');
    item.append(button);
    let note = index > next ? 'Locked' : attempt?.passed ? 'Passed' : 'Ready';
    if (attempt) note += ' · Best ' + attempt.best + '/5';
    item.append(element('span', note, 'lesson-marker'));
    return item;
  }));
  $('capstone-open').disabled = next !== lessonsPerCourse;
  $('capstone-open').setAttribute('aria-pressed', selected === 'capstone');
  $('capstone-summary').textContent = record?.capstone?.best
    ? 'Best capstone · ' + record.capstone.best.percent + '% · ' + record.capstone.best.letter
    : next === lessonsPerCourse ? 'All lessons passed. The capstone is ready.'
      : 'Pass all ten application checks to unlock the capstone.';
  const nextButton = $('next-lesson');
  nextButton.hidden = selected === 'capstone' || !record?.lessons[selected]?.passed;
  nextButton.textContent = selected === lessonsPerCourse - 1 ? 'Open final capstone' : 'Next lesson';
}
$('capstone-open').addEventListener('click', () => selectCourseItem('capstone'));
$('next-lesson').addEventListener('click', () => {
  const item = courseItem();
  if (typeof item === 'number') selectCourseItem(item === lessonsPerCourse - 1 ? 'capstone' : item + 1);
});

const studyLens = {
  science: ['Find the object or process you can see.', 'Use the observation to identify the process and explain what changes.', 'Distinguish the observation from the explanation. Identify an assumption or a variable you would control.'],
  math: ['Point to each number or shape before deciding what to do.', 'Write the quantities and units first, then show each operation.', 'Check the calculation in reverse and describe when the rule would no longer apply.'],
  english: ['Read the words aloud and point to the clue.', 'Quote a precise word or phrase and explain why it is relevant.', 'Compare an alternative reading and use specific evidence to justify your choice.'],
  history: ['Find out who was involved and what happened first.', 'Separate the event from the evidence someone left about it.', 'Distinguish an inference from a fact, then consider whose evidence would test the inference.'],
  geography: ['Picture where it happens. Point to the place or feature.', 'Connect what you see to a process and identify the scale you are using.', 'Explain how scale, conditions or unequal exposure could change the conclusion.'],
  django: ['Read one line at a time and say what you expect to happen.', 'Trace the input, the line that handles it, and the output.', 'Identify the component responsible, then predict what evidence a failing test would provide.']
};
function renderCoursework() {
  const item = courseItem();
  const course = syllabuses[currentTopic];
  const copy = $('lesson-copy');
  if (item === 'capstone') {
    $('coursework-title').textContent = 'Final capstone assessment';
    copy.replaceChildren(element('p', course.project),
      element('p', 'Complete the ten-question mastery exam and all ten decisions in the applied task. Each part counts for half of the final grade.'));
    return;
  }

  const lesson = course.lessons[item];
  const year = activeYear();
  const depth = year <= 2 ? 0 : year <= 6 ? 1 : 2;
  $('coursework-title').textContent = 'Lesson ' + (item + 1) + ' · ' + lesson.term;
  const steps = document.createElement('ol');
  const vocabulary = element('div', undefined, 'model-readout course-vocabulary');
  const definitions = document.createElement('dl');
  definitions.append(element('dt', lesson.term), element('dd', lesson.definition));
  if (item > 0) {
    const previous = course.lessons[item - 1];
    definitions.append(element('dt', previous.term), element('dd', previous.definition));
  }
  vocabulary.append(element('h3', 'Key vocabulary'), definitions);
  const worked = element('div', undefined, 'model-readout');
  worked.append(element('h3', 'Worked example'), element('p', lesson.example));
  const result = element('p');
  result.append(element('strong', 'Result · '), document.createTextNode(lesson.result));
  worked.append(result, element('p', lesson.reason));

  if (depth === 0) {
    steps.append(element('li', lesson.definition), element('li', studyLens[route][0]),
      element('li', 'Start with the worked example. Say what happened, then compare your answer with the result.'));
  } else {
    steps.append(element('li', 'Identify the idea. ' + lesson.definition),
      element('li', 'Find the clue in the case. ' + studyLens[route][depth]),
      element('li', 'Check your conclusion. ' + lesson.reason));
  }
  const components = [element('h3', depth === 0 ? 'Learn it in three steps' : 'Core concept breakdown'), steps, worked, vocabulary];
  if (course.examples) {
    const code = course.examples[item];
    const exercise = element('details', undefined, 'course-code');
    exercise.open = depth > 0;
    const pre = element('pre');
    pre.append(element('code', code));
    exercise.append(element('summary', 'Copyable Django example'), element('p', course.codeContext), pre,
      action('Copy code', async event => {
        const button = event.currentTarget;
        try { await navigator.clipboard.writeText(code); button.textContent = 'Copied'; }
        catch {
          const range = document.createRange();
          range.selectNodeContents(pre);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
          button.textContent = 'Selected · copy with your keyboard';
        }
      }));
    components.push(exercise);
  }

  const takeaways = element('div', undefined, 'model-readout');
  takeaways.append(element('h3', 'Key takeaways'), element('p', lesson.reason), element('p', yearlyPractice[year]));
  if (depth === 2) {
    const related = course.lessons[item > 0 ? item - 1 : item + 1];
    takeaways.append(element('p', 'Transfer task · ' + lesson.challenge),
      element('p', 'Compare with ' + related.term.toLowerCase() + '. ' + related.definition + ' Explain which idea is needed here and why.'));
  }
  components.push(takeaways);
  copy.replaceChildren(...components);
}
function renderCourse() {
  renderSyllabus();
  renderCoursework();
  renderQuiz();
}

function optionSet(answer, candidates) {
  const normalized = new Set([normalizeRubricAnswer(answer)]);
  const distractors = [];
  for (const value of shuffled(candidates)) {
    const key = normalizeRubricAnswer(value);
    if (!key || normalized.has(key)) continue;
    normalized.add(key);
    distractors.push(value);
    if (distractors.length === 3) break;
  }
  return { answer, wrong: distractors, choices: shuffled([answer, ...distractors]) };
}
function question(prompt, answer, others, hint) {
  return { prompt, hint, ...optionSet(answer, others) };
}
function lessonQuestions(lesson, collection) {
  const other = collection.filter(candidate => candidate !== lesson);
  const field = name => other.map(candidate => candidate[name]);
  const accepted = new Set([lesson.expected, ...lesson.aliases].map(normalizeRubricAnswer));
  const transferOptions = field('expected').filter(candidate => !accepted.has(normalizeRubricAnswer(candidate)));
  const younger = activeYear() <= 2;
  const questions = [
    question(younger ? 'Which word matches this idea? ' + lesson.definition : 'Which concept fits this description? ' + lesson.definition,
      lesson.term, field('term'), 'Look for the bold vocabulary label in the current lesson.'),
    question(lesson.example, lesson.result, field('result'), 'Start with the clues in the worked example.'),
    question(younger ? 'Why does the worked example make sense?' : 'Which reasoning supports the worked result?', lesson.reason, field('reason'),
      'Match the reasoning to the event or quantities in the worked example.'),
    question(lesson.challenge, lesson.expected, transferOptions, 'Apply the same idea to the new case before choosing.'),
    question(younger ? 'Which question is about ' + lesson.term.toLowerCase() + '?' : 'Which case would test your understanding of ' + lesson.term.toLowerCase() + '?',
      lesson.challenge, field('challenge'), 'Look for the situation that uses the current lesson vocabulary or method.')
  ];
  return questions;
}
function examQuestions(collection) {
  return collection.map((lesson, index) => {
    const other = collection.filter(candidate => candidate !== lesson);
    const number = 'Lesson ' + (index + 1) + ' · ';
    return index % 2
      ? question(number + lesson.example, lesson.result, other.map(candidate => candidate.result), 'Revisit the worked case on ' + lesson.term + '.')
      : question(number + 'Which explanation applies to ' + lesson.term.toLowerCase() + '?', lesson.reason, other.map(candidate => candidate.reason),
        'Remember how you justified the result in the ' + lesson.term + ' example.');
  });
}

function renderAssessmentQuestion({ prompt, answer, choices, wrong, hint, optional }, index, buff) {
  const field = document.createElement('fieldset');
  field.append(element('legend', (optional ? 'Notes practice · ' : (index + 1) + '. ') + prompt));
  const incorrect = [];
  for (const choice of choices) {
    const label = element('label', undefined, 'quiz-option');
    const input = document.createElement('input');
    Object.assign(input, { type: 'radio', name: 'question-' + index, value: choice, required: !optional });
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
  if (buff === 'hint' && wrong.length) {
    perk.append(action('Ask Nessie for a clue', () => {
      clue.textContent = hint + ' You can rule out “' + wrong[0] + '”.';
    }));
  }
  if (buff === 'eliminate' && incorrect.length >= 2) {
    const candidates = shuffled(incorrect);
    let step = 0;
    const button = action('50/50 · Step 1 of 2', () => {
      const option = candidates[step++];
      option.checked = false;
      option.disabled = true;
      option.closest('label').classList.add('eliminated');
      button.textContent = step === 1 ? '50/50 · Step 2 of 2' : '50/50 used';
      button.disabled = step === 2;
      clue.textContent = step === 1 ? 'One wrong answer removed.' : 'Two options remain.';
      clearQuizScore();
    });
    perk.append(button);
  }
  if (perk.childElementCount) field.append(perk, clue);
  field.append(feedback);
  return field;
}

function applicationFields(course) {
  $('capstone-project').textContent = course.project;
  $('capstone-fields').replaceChildren(...course.lessons.map((lesson, index) => {
    const field = document.createElement('fieldset');
    field.append(element('legend', (index + 1) + '. ' + lesson.term), element('p', lesson.challenge));
    const claim = element('label', 'Your answer');
    const input = document.createElement('input');
    Object.assign(input, { name: 'applied-' + index, required: true, maxLength: 160 });
    claim.append(input);
    const [label, select] = makeSelect('Reason', [
      'Choose a supporting reason',
      ...optionSet(lesson.definition, course.lessons.filter(candidate => candidate !== lesson).map(candidate => candidate.definition)).choices
    ]);
    select.name = 'reason-' + index;
    select.required = true;
    select.options[0].value = '';
    field.append(claim, label);
    return field;
  }));
}
function renderQuiz() {
  const item = courseItem();
  const course = syllabuses[currentTopic];
  const capstone = item === 'capstone';
  const record = courseRecord();
  const buff = pets[profile().equipped]?.buff;
  quizQuestions = capstone ? examQuestions(course.lessons)
    : lessonQuestions(course.lessons[item], course.lessons).concat(importQuestions(route, currentTopic, activeYear())
      .map(([prompt, answer, ...wrong]) => ({
        prompt, answer, wrong, choices: shuffled([answer, ...wrong]), optional: true, hint: 'Look back at your imported notes for the phrase that completes the idea.'
      })));
  $('assessment-title').textContent = capstone ? 'Part A · Comprehensive mastery exam' : 'Application challenge';
  $('assessment-instructions').textContent = capstone
    ? 'Answer one question from each lesson before completing the applied task.'
    : 'Get at least 4 of the 5 lesson questions right to unlock the next lesson. Imported notes questions are optional practice.';
  $('capstone-application').hidden = !capstone;
  $('quiz-score').textContent = '';
  $('capstone-rubric').replaceChildren();
  $('quiz-questions').replaceChildren(...quizQuestions.map((entry, index) => renderAssessmentQuestion(entry, index, buff)));
  if (capstone) {
    applicationFields(course);
    if (record.capstone?.last) showCapstoneResult(record.capstone.last, course);
  } else {
    $('capstone-fields').replaceChildren();
    const attempt = record?.lessons[item];
    if (attempt) $('quiz-score').textContent = 'Last score ' + attempt.last + '/5 · Best ' + attempt.best + '/5';
  }
}
function clearQuizScore() {
  $('quiz-score').textContent = '';
  $('capstone-rubric').replaceChildren();
  for (const node of $('quiz-questions').querySelectorAll('.quiz-feedback')) node.textContent = '';
}
$('quiz').addEventListener('change', clearQuizScore);
$('quiz').addEventListener('reset', event => {
  event.preventDefault();
  renderQuiz();
});

function normalizeRubricAnswer(text) {
  // Exact comparison with explicit aliases keeps extra guesses and contradictions from earning credit.
  return String(text ?? '').normalize('NFKC').toLowerCase().trim()
    .replace(/[−–—]/g, '-').replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/[.;]+$/, '').replace(/\s*([+*^/=])\s*/g, '$1').replace(/\s+/g, ' ').trim();
}
function letterGrade(percent) {
  return [[95, 'A+'], [90, 'A'], [85, 'A−'], [80, 'B+'], [75, 'B'], [70, 'C+'],
    [65, 'C'], [60, 'D'], [50, 'E'], [0, 'F']].find(([minimum]) => percent >= minimum)[1];
}
function gradeCapstone(data, examScore, course) {
  const criteria = course.lessons.map((lesson, index) => {
    const submitted = normalizeRubricAnswer(data.get('applied-' + index));
    const concept = [lesson.expected, ...lesson.aliases].some(value => normalizeRubricAnswer(value) === submitted);
    return { concept, reasoning: data.get('reason-' + index) === lesson.definition };
  });
  const appliedScore = criteria.reduce((score, { concept, reasoning }) => score + Number(concept) + Number(reasoning), 0);
  const percent = Math.round(50 * examScore / course.lessons.length + 50 * appliedScore / (course.lessons.length * 2));
  return { examScore, appliedScore, criteria, percent, letter: letterGrade(percent) };
}
function showCapstoneResult(result, course, bonus = '') {
  $('quiz-score').textContent = result.percent + '% · Grade ' + result.letter + ' · Exam ' + result.examScore +
    '/10 · Applied synthesis ' + result.appliedScore + '/20' + bonus;
  const rubric = document.createElement('ol');
  result.criteria.forEach(({ concept, reasoning }, index) => {
    const lesson = course.lessons[index];
    const item = element('li', undefined, 'model-readout');
    item.append(element('strong', lesson.term + ' · ' + (Number(concept) + Number(reasoning)) + '/2'));
    item.append(element('p', concept ? 'Decision · correct' : 'Decision to review · ' + lesson.expected));
    item.append(element('p', reasoning ? 'Reasoning · correct' : 'Reason to review · ' + lesson.definition));
    rubric.append(item);
  });
  $('capstone-rubric').replaceChildren(element('h3', 'Applied rubric breakdown'), rubric);
}

function recordCapstone(data, score, record) {
  const course = syllabuses[currentTopic];
  const result = gradeCapstone(data, score, course);
  const previous = record.capstone;
  const best = !previous || result.percent > previous.best.percent ? result : previous.best;
  const baseXp = best.percent >= 60 ? Math.floor(best.percent * 1.5) : 0;
  const baseCoins = best.percent >= 60 ? Math.floor(best.percent / 2) : 0;
  const xp = studyXp(Math.max(0, baseXp - (previous?.baseXp || 0)));
  const coins = Math.max(0, baseCoins - (previous?.baseCoins || 0));
  record.capstone = { last: result, best, baseXp, baseCoins, attempts: (previous?.attempts || 0) + 1 };
  profile().xp += xp;
  profile().coins += coins;
  persist();
  updateIdentity();
  showCapstoneResult(result, course, xp || coins ? ' · Bonus +' + xp + ' XP, +' + coins + ' Coins' : '');
}
function recordChallenge(score, index, record) {
  const before = record.lessons[index];
  const passed = score >= passMark;
  record.lessons[index] = { last: score, best: Math.max(score, before?.best || 0),
    attempts: (before?.attempts || 0) + 1, passed: passed || Boolean(before?.passed) };
  const xp = passed && !before?.passed ? studyXp(80) : 0;
  profile().xp += xp;
  if (xp) {
    noteActivity(profile(), 'lesson');
    if (route === 'django') noteActivity(profile(), 'django');
  }
  persist();
  updateIdentity();
  const outcome = passed ? 'Passed.' : before?.passed ? 'Earlier pass retained.' : 'Review the feedback and try again.';
  $('quiz-score').textContent = 'Score ' + score + '/5. ' + outcome + (xp ? ' +' + xp + ' XP.' : '');
}
$('quiz').addEventListener('submit', async event => {
  event.preventDefault();
  const account = signedIn;
  const key = courseKey();
  const item = courseItem();
  const questionSet = quizQuestions;
  const data = new FormData(event.currentTarget);
  const submit = event.currentTarget.querySelector('[type="submit"]');
  if (submit.disabled) return;
  submit.disabled = true;
  const save = () => {
    if (signedIn !== account || courseKey() !== key || quizQuestions !== questionSet) return;
    const saved = read(accountKey, {})[account];
    if (saved) accounts[account] = saved;
    const record = courseRecord();
    if (item === 'capstone' ? unlockedLesson(record) !== lessonsPerCourse : item > unlockedLesson(record)) return;
    let correct = 0;
    questionSet.forEach(({ answer, optional }, index) => {
      const value = data.get('question-' + index);
      const matches = value === answer;
      if (matches && !optional) correct++;
      $('feedback-' + index).textContent = !value && optional ? ''
        : matches ? 'Correct.' : 'Review this answer · ' + answer;
    });
    const firstAttempt = item === 'capstone' ? !record?.capstone : !record?.lessons[item];
    if (firstAttempt || !profile().daily[todayKey()]?.quiz) noteActivity(profile(), 'quiz');
    const writable = courseRecord(route, currentTopic, true);
    if (item === 'capstone') recordCapstone(data, correct, writable);
    else {
      // Pin this lesson while unlocking the next so feedback stays with its questions.
      selectedCourseItems.set(account + ':' + key, item);
      recordChallenge(correct, item, writable);
    }
    renderSyllabus();
    updateFolderLinks(route);
  };
  try {
    if (navigator.locks) await navigator.locks.request('nexora-arena-' + account, save);
    else save();
  } catch {
    $('quiz-score').textContent = 'Nexora couldn’t record this submission. Please try again.';
  } finally {
    submit.disabled = false;
  }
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
let renderedChatCount = 0;
let renderedChatKey = '';
function renderChat() {
  if (!profile()) return;
  for (const button of $('tutor-subjects').children) button.setAttribute('aria-pressed', button.dataset.subject === tutorSubject);
  const messages = profile().messages.filter(message => message.subject === tutorSubject);
  const chatKey = signedIn + ':' + tutorSubject;
  const grew = renderedChatKey === chatKey && messages.length > renderedChatCount;
  renderedChatKey = chatKey;
  renderedChatCount = messages.length;
  const log = $('chat-log');
  const nodes = messages.length
    ? messages.map((message, index) => {
      const bubble = element('div', undefined, 'message ' + (message.student ? 'student' : 'nessie'));
      if (grew && index === messages.length - 1) bubble.classList.add('new-message');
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
  const mascot = $('nessie-art');
  mascot.dataset.state = thinking ? 'thinking' : grew ? 'answering' : 'idle';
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

const arenaGlyphs = [
  '<path d="m16 48 6-21 16-11 18 4 15 25-8 15H27z M22 27l16 8 18-15m-18 15-3 14 28 11"/>',
  '<path d="M26 15h25l14 15v34H26z M51 15v15h14M33 39h24m-24 9h24m-24 9h16"/>',
  '<circle cx="27" cy="54" r="8"/><circle cx="52" cy="54" r="8"/><path d="m32 48 28-33-5 17-16 13-4 5m4-5L19 15l4 17 23 18"/>'
];
const petArtwork = [
  '<path d="M18 20l11 6a28 28 0 0 1 22 0l11-6v25a22 22 0 0 1-44 0z"/><circle cx="31" cy="41" r="6"/><circle cx="49" cy="41" r="6"/><path d="m36 49 4 5 4-5"/>',
  '<path d="M17 47 9 19l23 13 8-9 8 9 23-13-8 28-12 2-3 13H32l-3-13z M35 42h.01m10 0h.01M36 54q4 4 8 0"/>',
  '<path d="m17 17 19 10h8l19-10-1 28-22 18-22-18z M29 42h6m10 0h6m-15 9 4 4 4-4"/>',
  '<path d="m21 26 13-9h13l12 9 6 16-6 16-19 9-19-9-6-16z M26 41h11m6 0h11M35 53h10m-5-36-4 15 10 1"/>',
  '<path d="M13 55c-1-12 9-16 13-25 5-12 20-13 28-4 4 6 3 11 11 19 8 9 3 19-7 19H24c-8 0-12-3-11-9z M32 46h.01m16 0h.01m-12 7q4 4 8 0"/>'
];
const rarities = ['Rare', 'Legendary', 'Epic', 'Rare', 'Common'];
function arenaEmblem(move) {
  const shape = arenaGlyphs[move] || '<path d="M29 33c0-14 25-16 25 0 0 10-14 10-14 20m0 8h.01"/>';
  return svgGraphic('<circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" opacity=".24" stroke-dasharray="1 4"/>' +
    '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">' + shape + '</g>', '0 0 80 80');
}
function petEmblem(index) {
  return svgGraphic('<circle cx="40" cy="40" r="36" fill="currentColor" opacity=".12"/><circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" opacity=".54" stroke-dasharray="2 5"/>' +
    '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">' +
    petArtwork[index] + '</g>', '0 0 80 80');
}
let visibleRoundKey = '';
let burstTimer;
function updateArenaArtwork(round, remaining) {
  const stage = $('arena-stage');
  const phase = !round ? 'ready' : remaining ? 'waiting' : 'revealed';
  const key = round ? [signedIn, round.you, round.opponent, round.outcome].join('/') : signedIn + '/ready';
  const newRound = visibleRoundKey !== key || stage.dataset.phase !== phase;
  if (newRound) {
    $('player-art').replaceChildren(arenaEmblem(round?.you));
    $('opponent-art').replaceChildren(arenaEmblem(phase === 'revealed' ? round.opponent : undefined));
    clearTimeout(burstTimer);
    $('arena-particles').replaceChildren();
    if (!reducedMotion.matches && stage.dataset.phase === 'waiting' && phase === 'revealed' && visibleRoundKey === key && round.outcome === 1) {
      const palette = ['#00f5d4', '#ffb703', '#ff94c7', '#ccb5ff'];
      const particles = Array.from({ length: 28 }, (_, index) => {
        const angle = index * Math.PI * 2 / 28;
        const radius = 32 + (index * 37 % 79);
        const particle = element('i', undefined, 'burst-spark');
        particle.style.setProperty('--spark', palette[index % palette.length]);
        particle.style.setProperty('--spark-x', Math.cos(angle) * radius + 'px');
        particle.style.setProperty('--spark-y', Math.sin(angle) * radius * .72 + 'px');
        return particle;
      });
      $('arena-particles').append(...particles);
      burstTimer = setTimeout(() => $('arena-particles').replaceChildren(), 980);
    }
    stage.dataset.phase = phase;
    visibleRoundKey = key;
  }
  $('arena-count').textContent = remaining || '';
}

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
    label.append(progressStrip(progress / target));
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
    const row = element('article', undefined, 'pet-card');
    const rarity = rarities[index];
    row.dataset.rarity = rarity;
    const equipped = user.equipped === index;
    row.dataset.equipped = String(equipped);
    const button = action(equipped ? 'Unequip' : 'Equip', () => {
      user.equipped = equipped ? null : index;
      persist();
      renderRewards();
    });
    button.setAttribute('aria-pressed', equipped);
    row.append(petEmblem(index), element('span', rarity, 'rarity-chip'), element('strong', pet.name), element('p', pet.description), button);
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
  updateArenaArtwork(round, remaining);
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
    updateIdentity();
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
  const completed = tasks.filter(task => task.done).length;
  $('task-progress').textContent = tasks.length ? completed + ' of ' + tasks.length + ' complete' : 'Add your first study task.';
  const currentStrip = $('task-progress').nextElementSibling;
  if (currentStrip?.classList.contains('progress-track')) {
    currentStrip.firstElementChild.style.setProperty('--fraction', tasks.length ? completed / tasks.length : 0);
  } else $('task-progress').after(progressStrip(tasks.length ? completed / tasks.length : 0));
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
let analyser, spectrumBins, spectrumFrame = 0, spectrumVisible = true;
const spectrumCanvas = $('frequency');
const spectrumContext = spectrumCanvas.getContext('2d');

function paintSpectrum(live) {
  const ctx = spectrumContext;
  if (!ctx) return;
  const width = spectrumCanvas.width, height = spectrumCanvas.height;
  ctx.clearRect(0, 0, width, height);
  const gradient = ctx.createLinearGradient(0, height, width, 0);
  gradient.addColorStop(0, '#8568fd');
  gradient.addColorStop(.54, '#00f5d4');
  gradient.addColorStop(1, '#f5a5dc');
  ctx.fillStyle = gradient;
  if (live) analyser.getByteFrequencyData(spectrumBins);
  const bars = 42, span = width / bars;
  const frequencyBin = fraction => Math.floor(30 * (5200 / 30) ** fraction * (analyser.fftSize / audio.sampleRate));
  for (let i = 0; i < bars; i++) {
    const from = live ? Math.max(1, frequencyBin(i / bars)) : 0;
    const to = live ? Math.min(spectrumBins.length - 1, Math.max(from, frequencyBin((i + 1) / bars))) : 0;
    let peak = 0;
    if (live) for (let bin = from; bin <= to; bin++) peak = Math.max(peak, spectrumBins[bin]);
    const size = 3 + (peak / 255) ** 1.55 * (height - 12);
    ctx.globalAlpha = live ? .38 + peak / 440 : .34;
    ctx.fillRect(i * span + 3, (height - size) * .5, Math.max(2, span - 6), size);
  }
  ctx.globalAlpha = 1;
}
function spectrumRunning() {
  return route === 'home' && musicPlaying && Boolean(analyser) && spectrumVisible && !reducedMotion.matches && !document.hidden;
}
function updateSpectrum() {
  if (spectrumRunning()) {
    if (spectrumFrame) return;
    const draw = () => {
      spectrumFrame = 0;
      if (!spectrumRunning()) return;
      paintSpectrum(true);
      spectrumFrame = requestAnimationFrame(draw);
    };
    spectrumFrame = requestAnimationFrame(draw);
  } else {
    if (spectrumFrame) cancelAnimationFrame(spectrumFrame);
    spectrumFrame = 0;
    paintSpectrum(false);
  }
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    spectrumVisible = entry.isIntersecting;
    updateSpectrum();
  }).observe(spectrumCanvas);
}
document.addEventListener('visibilitychange', updateSpectrum);
reducedMotion.addEventListener('change', updateSpectrum);
function prepareAudioGraph() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!audio) {
    audio = new Audio();
    master = audio.createGain();
    master.gain.value = 0;
  }
  if (analyser) return;
  analyser = audio.createAnalyser();
  analyser.fftSize = 2048;
  analyser.minDecibels = -100;
  analyser.maxDecibels = -35;
  analyser.smoothingTimeConstant = .82;
  spectrumBins = new Uint8Array(analyser.frequencyBinCount);
  master.disconnect();
  master.connect(analyser);
  analyser.connect(audio.destination);
  if (audio.createMediaElementSource) {
    try { audio.createMediaElementSource(uploadedAudio).connect(analyser); }
    catch { /* The media element can play directly when source routing is unavailable. */ }
  }
}

function updateMusic() {
  $('music-toggle').textContent = musicPlaying ? 'Pause' : 'Play';
  uploadedAudio.volume = volume();
  if (master) master.gain.setTargetAtTime(musicPlaying && activeMusic === 'curated' ? volume() * .72 : 0, audio.currentTime, .065);
  updateSpectrum();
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
    prepareAudioGraph();
    if ($('track').value === 'custom') {
      uploadedAudio.volume = volume();
      await Promise.all([audio?.resume(), uploadedAudio.play()]);
      if (revision !== audioRevision || !profile()) { uploadedAudio.pause(); return; }
      activeMusic = 'custom';
    } else {
      if (!audio) throw Error('Web Audio unavailable');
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
});
window.addEventListener('pageshow', event => {
  if (event.persisted) window.location.reload();
});
updateIdentity();
navigate();
