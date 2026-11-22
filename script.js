'use strict';

const TAU = Math.PI * 2;
const SUN_DIAMETER = 1392700;
const AU = 149.5978707; // Million kilometres
const EARTH_YEAR = 365.25;
const terrestrial = 'Rocky (Terrestrial)';
const gas = 'Gas Giant';
const ice = 'Ice Giant';

const planets = [
  { name: 'Mercury', type: terrestrial, color: '#9a928c', diameter: 4879, distance: 57.9, temperature: 167, moons: 0, major: [], rotation: 1407.6, period: 88, phase: 3.9, radius: 6,
    overview: 'Mercury’s gray surface is pitted with impact craters. Its thin exosphere barely traps heat, so temperatures swing dramatically between day and night.' },
  { name: 'Venus', type: terrestrial, color: '#e3ca8c', diameter: 12104, distance: 108.2, temperature: 464, moons: 0, major: [], rotation: -5832.5, period: 224.7, phase: 5.5, radius: 9,
    overview: 'Thick sulfuric acid clouds hide the rocky surface. A dense carbon dioxide atmosphere drives a runaway greenhouse effect, making Venus the hottest planet.' },
  { name: 'Earth', type: terrestrial, color: '#528dce', diameter: 12742, distance: 149.6, temperature: 15, moons: 1, major: ['Moon'], rotation: 23.93, period: 365.26, phase: 2.4, radius: 10,
    overview: 'Liquid oceans cover about 71% of Earth. Continents, polar ice and swirling weather systems break up the blue expanse.' },
  { name: 'Mars', type: terrestrial, color: '#c57250', diameter: 6779, distance: 228, temperature: -65, moons: 2, major: ['Phobos', 'Deimos'], rotation: 24.62, period: 687, phase: .62, radius: 8,
    overview: 'Iron oxide gives Mars its rusty color. Dark volcanic terrain interrupts its dusty plains, and water ice and seasonal carbon dioxide frost collect at the poles.' },
  { name: 'Jupiter', type: gas, color: '#d9ae8e', diameter: 139822, distance: 778.5, temperature: -110, moons: 115, major: ['Io', 'Europa', 'Ganymede', 'Callisto'], rotation: 9.93, period: 4331, phase: 4.55, radius: 24, moonPage: 'jupiter/jupiter-moons',
    overview: 'Fast winds stretch ammonia clouds into alternating belts and zones. The Great Red Spot is a long-lived storm in Jupiter’s southern hemisphere.' },
  { name: 'Saturn', type: gas, color: '#e1c48e', diameter: 116464, distance: 1432, temperature: -140, moons: 293, major: ['Titan', 'Enceladus', 'Rhea', 'Iapetus'], rotation: 10.66, period: 10747, phase: 5.81, radius: 20, tilt: -24, rings: '#d9c096b0', moonPage: 'saturn/moons',
    overview: 'Saturn’s pale cloud belts are visible through atmospheric haze. Countless pieces of ice and rock form its broad rings, separated by gaps such as the Cassini Division.' },
  { name: 'Uranus', type: ice, color: '#9cdedb', diameter: 50724, distance: 2867, temperature: -195, moons: 29, major: ['Miranda', 'Ariel', 'Umbriel', 'Titania', 'Oberon'], rotation: -17.24, period: 30589, phase: 2.55, radius: 14, tilt: 72, rings: '#a9dedb55', moonPage: 'uranus/moons',
    overview: 'Methane absorbs red light, giving Uranus its pale cyan color. The planet rotates almost on its side and has a system of narrow, dark rings.' },
  { name: 'Neptune', type: ice, color: '#5079d5', diameter: 49244, distance: 4515, temperature: -200, moons: 16, major: ['Triton', 'Proteus', 'Nereid'], rotation: 16.11, period: 59800, phase: .88, radius: 15, moonPage: 'neptune/moons',
    overview: 'Supersonic winds whip through Neptune’s blue atmosphere. Bright, high-altitude methane ice clouds form streaks above deeper weather systems.' }
];

const $ = id => document.getElementById(id);
const map = $('map');
const orbitCanvas = $('orbits');
const orbitContext = orbitCanvas.getContext('2d');
const starCanvas = $('stars');
const starContext = starCanvas.getContext('2d');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const state = { playing: !reduceMotion.matches, trueScale: false, days: 0, speed: 1, zoom: 1, panX: 0, panY: 0, selected: null, following: null };
const viewport = {};
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function ellipse(ctx, x, y, rx, ry, color, angle = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  ctx.fill();
}

function traceLand(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function bands(ctx, random, palette, amplitude, count = 100) {
  for (let i = 0; i < count; i++) {
    const y = i / count;
    const phase = random() * TAU;
    ctx.strokeStyle = palette[Math.floor((y + .017 * Math.sin(y * 79)) * palette.length + palette.length) % palette.length];
    ctx.globalAlpha = .25 + random() * .5;
    ctx.lineWidth = .7 / count + random() * 2.8 / count;
    ctx.beginPath();
    for (let x = -.05; x < 1.08; x += .025) {
      ctx.lineTo(x, y + amplitude * (Math.sin(x * 7 + y * 10) + .32 * Math.sin(x * 23 + phase)));
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function clouds(ctx, random, systems, color) {
  systems.forEach(([x, y, size, angle]) => {
    for (let i = 0; i < 75; i++) {
      const r = random() * size;
      const theta = random() * 2.9 + r * 17 + angle;
      ellipse(ctx, x + Math.cos(theta) * r, y + Math.sin(theta) * r * .73,
        .009 + random() * .035, .003 + random() * .012, color, theta + Math.PI / 2);
    }
  });
}

function makeTexture(planet, index) {
  const texture = document.createElement('canvas');
  texture.width = texture.height = 320;
  const ctx = texture.getContext('2d');
  const random = randomGenerator(93 + index * 67);
  ctx.scale(320, 320);

  if (index === 0 || index === 3) {
    const mars = index === 3;
    for (let i = 0; i < 420; i++) {
      const size = .008 + random() * .052;
      ellipse(ctx, random(), random(), size, size * .75, i % 2 ? '#11101918' : '#ffe8bb21');
    }
    for (let i = 0; i < (mars ? 26 : 85); i++) {
      const x = random(), y = random(), size = .009 + random() ** 3 * .076;
      ellipse(ctx, x, y, size, size * .87, '#fce8d34d');
      ellipse(ctx, x - size * .08, y - size * .12, size * .85, size * .72, '#403a3b70');
    }
    if (mars) {
      traceLand(ctx, [[.07,.59],[.19,.44],[.26,.46],[.38,.39],[.43,.47],[.53,.46],[.62,.53],[.53,.56],[.56,.63],[.41,.65],[.28,.57],[.2,.66]], '#4925309c');
      ellipse(ctx, .35, .43, .055, .027, '#6d3432', -.3);
      ellipse(ctx, .47, .035, .22, .079, '#f9eee4d9');
      ellipse(ctx, .58, .97, .16, .054, '#efe6e1ce');
    }
  } else if (index === 2) {
    const continents = [
      [[.05,.24],[.13,.2],[.2,.17],[.33,.19],[.38,.23],[.34,.29],[.28,.32],[.28,.39],[.22,.4],[.23,.46],[.3,.5],[.25,.51],[.19,.44],[.14,.43],[.11,.34],[.06,.32]],
      [[.31,.49],[.4,.53],[.44,.61],[.39,.67],[.37,.77],[.31,.86],[.27,.79],[.28,.68],[.24,.6],[.26,.53]],
      [[.55,.37],[.62,.34],[.72,.4],[.74,.49],[.67,.55],[.64,.65],[.58,.71],[.53,.62],[.49,.53],[.46,.47],[.5,.41]],
      [[.54,.32],[.6,.25],[.7,.22],[.73,.15],[.83,.17],[.94,.23],[.97,.32],[.91,.37],[.88,.46],[.82,.49],[.79,.59],[.74,.51],[.69,.46],[.68,.37],[.63,.39],[.61,.35]],
      [[.8,.69],[.87,.64],[.95,.67],[.98,.76],[.87,.79],[.8,.76]]
    ];
    continents.forEach((points, i) => traceLand(ctx, points, ['#668d51','#54854e','#9c9b61','#76945c','#bd9057'][i]));
    traceLand(ctx, [[.5,.41],[.62,.36],[.72,.43],[.71,.49],[.59,.5],[.48,.47]], '#c6a36d');
    ellipse(ctx, .4, .145, .065, .039, '#e2f0ec', -.44);
    ellipse(ctx, .51, 1.01, .39, .089, '#e7f5f5');
    clouds(ctx, random, [[.19,.3,.22,1],[.61,.54,.27,-.5],[.62,.21,.19,2],[.34,.76,.23,3],[.9,.38,.16,0]], '#f0ffff59');
  } else {
    const palettes = {
      1: ['#fff5cc','#dbc68f','#fcf0bf','#c7aa6e','#f1dfa7','#ffefb3','#d9bc80'],
      4: ['#b68a70','#e4c8a7','#ac6e52','#e5d2b9','#bf8261','#f5ddbb','#9e6c57','#c49b7f'],
      5: ['#b7986e','#e5cca1','#edd4ad','#bb986c','#f0dcae','#ddbd82','#b6a18a'],
      6: ['#b6e5db','#9aced0','#acdeda','#a5d1d2','#bdebe4'],
      7: ['#496ac4','#658bdf','#425fb5','#7494e8','#4f6dcc','#567bd7']
    };
    bands(ctx, random, palettes[index], index === 1 ? .052 : .019);
    if (index === 4) {
      ellipse(ctx, .67, .64, .166, .075, '#eac3a6', -.06);
      ellipse(ctx, .67, .64, .14, .059, '#b6543e', -.06);
      ellipse(ctx, .65, .632, .098, .035, '#d17a54', -.06);
      ellipse(ctx, .63, .631, .058, .015, '#a64d3c', -.06);
    }
    if (index === 7) clouds(ctx, random, [[.42,.43,.12,2],[.68,.7,.16,.5]], '#c2daff35');
  }

  for (let i = 0; i < 3300; i++) {
    ellipse(ctx, random(), random(), .001 + random() * .003, .0015, i % 2 ? '#fff2' : '#08102120');
  }
  return texture;
}

function applyArt(art, planet, size) {
  art.className = 'art' + (planet.rings ? ' ringed ' + planet.name.toLowerCase() : '');
  art.style.setProperty('--diameter', size + 'px');
  art.style.setProperty('--color', planet.color);
  art.style.setProperty('--tilt', (planet.tilt || 0) + 'deg');
  art.style.setProperty('--rings', planet.rings || 'transparent');
  const canvas = art.querySelector('canvas');
  canvas.width = canvas.height = size > 30 ? 320 : 80;
  canvas.getContext('2d').drawImage(planet.texture, 0, 0, canvas.width, canvas.height);
}

function makeButtons(planet) {
  const mapButton = document.createElement('button');
  mapButton.type = 'button';
  mapButton.className = 'planet';
  mapButton.style.setProperty('--color', planet.color);
  mapButton.setAttribute('aria-label', planet.name);
  mapButton.innerHTML = '<span class="art"><span class="sphere"><canvas></canvas></span></span><span class="marker" aria-hidden="true"></span><span class="planet-label" aria-hidden="true"></span>';
  mapButton.querySelector('.planet-label').textContent = planet.name;
  planet.art = mapButton.querySelector('.art');
  applyArt(planet.art, planet, planet.radius * 2);

  const quickButton = document.createElement('button');
  quickButton.type = 'button';
  quickButton.innerHTML = '<span class="art" aria-hidden="true"><span class="sphere"><canvas></canvas></span></span>';
  quickButton.append(planet.name);
  applyArt(quickButton.querySelector('.art'), planet, 18);

  for (const button of [mapButton, quickButton]) {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      selectPlanet(planet, button);
    });
  }

  $('map-planets').append(mapButton);
  $('quick-select').append(quickButton);
  planet.mapButton = mapButton;
  planet.quickButton = quickButton;
}

let lastSelector;
let suppressMapClick = false;

function updateFollow() {
  map.parentElement.classList.toggle('following', Boolean(state.following));
  $('follow').setAttribute('aria-pressed', Boolean(state.following));
  $('follow').textContent = state.following ? 'Stop Following' : 'Focus / Follow Planet';
}

function selectPlanet(planet, selector) {
  if (state.following !== planet) state.following = null;
  state.selected = planet;
  lastSelector = selector;
  updateFollow();
  for (const candidate of planets) {
    for (const button of [candidate.mapButton, candidate.quickButton]) {
      button.setAttribute('aria-pressed', candidate === planet);
    }
  }

  $('classification').textContent = planet.type;
  $('planet-name').textContent = planet.name;
  $('overview').textContent = planet.overview;
  $('moon-source').href = 'https://science.nasa.gov/' + (planet.moonPage || 'solar-system/moons') + '/';
  applyArt($('portrait'), planet, 124);
  const rotation = Math.abs(planet.rotation);
  const fields = [
    ['Mean diameter', number.format(planet.diameter) + ' km', number.format(planet.diameter / 12742) + '× Earth'],
    ['Mean Sun distance', number.format(planet.distance) + ' million km', number.format(planet.distance / AU) + ' AU'],
    ['Average temperature', planet.temperature + ' °C', Math.round(planet.temperature * 1.8 + 32) + ' °F'],
    ['Known moons', planet.moons, planet.major.join(', ') || 'No known moons'],
    ['Rotation period', number.format(rotation) + ' hours', number.format(rotation / 24) + ' Earth days' + (planet.rotation < 0 ? ' · retrograde' : '')],
    ['Orbital period', number.format(planet.period) + ' Earth days', number.format(planet.period / EARTH_YEAR) + ' Earth years']
  ];

  $('stats').replaceChildren(...fields.map(([label, value, secondary]) => {
    const item = document.createElement('div');
    const title = document.createElement('dt');
    const description = document.createElement('dd');
    const sub = document.createElement('small');
    title.textContent = label;
    sub.textContent = secondary;
    description.append(String(value), sub);
    item.append(title, description);
    return item;
  }));

  const panel = $('details');
  panel.inert = false;
  panel.classList.add('open');
  panel.scrollTop = 0;
  $('close-details').focus({ preventScroll: true });
}

function stopFollowing() {
  if (!state.following) return;
  state.following = null;
  updateFollow();
}

function closeDetails() {
  stopFollowing();
  state.selected.mapButton.setAttribute('aria-pressed', 'false');
  state.selected.quickButton.setAttribute('aria-pressed', 'false');
  state.selected = null;
  $('details').classList.remove('open');
  $('details').inert = true;
  const returnTarget = lastSelector?.tabIndex === -1 ? planets.find(planet => planet.mapButton === lastSelector)?.quickButton : lastSelector;
  returnTarget?.focus({ preventScroll: true });
}

const randomStar = randomGenerator(538);
const stars = Array.from({ length: 420 }, () => ({
  x: randomStar(), y: randomStar(), radius: .25 + randomStar() ** 4 * 1.15,
  opacity: .2 + randomStar() * .65, phase: randomStar() * TAU
}));

function sizeCanvas(canvas, ctx, width, height) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function resize() {
  const { width, height } = map.getBoundingClientRect();
  const compact = matchMedia('(max-width: 760px)').matches;
  const centerY = compact ? height * .66 : height * .5;
  Object.assign(viewport, {
    width, height, compact, centerX: width * (compact ? .5 : .65), centerY,
    fit: Math.max(45, Math.min(width * (compact ? .44 : .30), compact ? height - centerY - 41 : height * .45))
  });
  sizeCanvas(orbitCanvas, orbitContext, width, height);
  sizeCanvas(starCanvas, starContext, innerWidth, innerHeight);
}

function paintStars(time) {
  starContext.clearRect(0, 0, innerWidth, innerHeight);
  for (const star of stars) {
    starContext.globalAlpha = star.opacity * (.78 + .22 * Math.sin(time / 1300 + star.phase));
    ellipse(starContext, star.x * innerWidth, star.y * innerHeight, star.radius, star.radius, '#d5e3ff');
  }
  starContext.globalAlpha = 1;
}

function truePixelsPerKm(zoom = state.zoom) {
  return viewport.fit * zoom / (planets.at(-1).distance * 1e6);
}

function orbitRadius(planet, index) {
  if (state.trueScale) return planet.distance * 1e6 * truePixelsPerKm();
  return [.19, .295, .4, .505, .635, .758, .875, 1][index] * viewport.fit * state.zoom;
}

function drawMap() {
  const { width, height, fit, centerX, centerY } = viewport;
  const positions = planets.map((planet, index) => {
    const angle = planet.phase - TAU * (state.days % planet.period) / planet.period;
    const orbit = orbitRadius(planet, index);
    return { planet, orbit, x: Math.cos(angle) * orbit, y: Math.sin(angle) * orbit };
  });

  if (state.following) {
    const target = positions.find(position => position.planet === state.following);
    const focusX = viewport.compact ? width / 2 : Math.min(centerX, width - 465);
    const focusY = viewport.compact ? height * .22 : height * .31;
    state.panX = focusX - centerX - target.x;
    state.panY = focusY - centerY - target.y;
  }
  const x = centerX + state.panX;
  const y = centerY + state.panY;
  const pixelsPerKm = truePixelsPerKm();
  const sunSize = state.trueScale ? SUN_DIAMETER * pixelsPerKm : Math.min(82, Math.max(30, fit * .31)) * state.zoom;
  const sun = $('sun');
  sun.style.width = sun.style.height = sunSize + 'px';
  sun.style.transform = `translate(${x - sunSize / 2}px, ${y - sunSize / 2}px)`;
  sun.style.visibility = sunSize < .25 ? 'hidden' : 'visible';
  sun.style.setProperty('--glow', state.trueScale ? '0px' : '8px');

  orbitContext.clearRect(0, 0, width, height);
  const visibleLabels = [];
  const showOrbits = $('orbit-lines').checked;
  for (const { planet, orbit, x: px, y: py } of positions) {
    if (showOrbits) {
      orbitContext.beginPath();
      orbitContext.strokeStyle = planet === state.selected ? '#9ebcf282' : '#687ea849';
      orbitContext.arc(x, y, orbit, 0, TAU);
      orbitContext.stroke();
    }

    const diameter = state.trueScale ? planet.diameter * pixelsPerKm : 2 * planet.radius * Math.min(1.16, fit / 220) * state.zoom;
    const hit = Math.max(26, diameter * (planet.rings ? 1.48 : 1) + 7);
    const button = planet.mapButton;
    button.classList.toggle('tiny', diameter < 3);
    const label = { x: px, y: py + hit / 2 };
    const crowded = visibleLabels.some(other => Math.abs(other.x - label.x) < 61 && Math.abs(other.y - label.y) < 15);
    button.classList.toggle('crowded', crowded);
    if (!crowded) visibleLabels.push(label);
    button.style.setProperty('--hit', hit + 'px');
    button.style.transform = `translate(${x + px - hit / 2}px, ${y + py - hit / 2}px)`;
    planet.art.style.setProperty('--diameter', diameter + 'px');
    const offscreen = x + px + hit / 2 < 0 || x + px - hit / 2 > width || y + py + hit / 2 < 0 || y + py - hit / 2 > height;
    button.tabIndex = offscreen ? -1 : 0;
  }
}

const maxZoom = () => state.trueScale ? 4096 : 8;

function updateZoomControls() {
  $('zoom-in').disabled = state.zoom >= maxZoom();
  $('zoom-out').disabled = state.zoom <= .25;
}

function zoomBy(factor, x = viewport.centerX, y = viewport.centerY) {
  const nextZoom = Math.max(.25, Math.min(maxZoom(), state.zoom * factor));
  if (!state.following) {
    const ratio = nextZoom / state.zoom;
    state.panX = x - viewport.centerX - (x - viewport.centerX - state.panX) * ratio;
    state.panY = y - viewport.centerY - (y - viewport.centerY - state.panY) * ratio;
  }
  state.zoom = nextZoom;
  updateZoomControls();
}

function resetView() {
  stopFollowing();
  Object.assign(state, { zoom: 1, panX: 0, panY: 0 });
  updateZoomControls();
}

function updatePlay() {
  $('play').textContent = state.playing ? 'Ⅱ Pause' : '▶ Play';
}

planets.forEach((planet, index) => {
  planet.texture = makeTexture(planet, index);
  makeButtons(planet);
});
resize();
new ResizeObserver(resize).observe(map);
window.addEventListener('resize', resize);

$('open-guide').addEventListener('click', () => $('guide').showModal());
$('close-details').addEventListener('click', closeDetails);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('guide').open && state.selected) closeDetails();
});

$('follow').addEventListener('click', () => {
  if (state.following) stopFollowing();
  else {
    state.following = state.selected;
    if (state.trueScale) {
      const fitScale = truePixelsPerKm(1);
      state.zoom = Math.max(state.zoom, Math.min(maxZoom(), 30 / (state.selected.diameter * fitScale)));
      updateZoomControls();
    }
    updateFollow();
  }
});

$('scale').addEventListener('change', event => {
  state.trueScale = event.target.checked;
  map.classList.toggle('true-scale', state.trueScale);
  resetView();
  $('mode-description').textContent = state.trueScale
    ? 'Diameters and distances share one scale. Use the planet bar to find worlds too small to see.'
    : 'Explore the eight worlds that orbit our Sun. Select a planet to take a closer look.';
});

$('play').addEventListener('click', () => {
  state.playing = !state.playing;
  updatePlay();
});
updatePlay();

$('speed').addEventListener('input', event => {
  state.speed = Number(event.target.value);
  $('speed-value').value = state.speed + '×';
});

$('zoom-in').addEventListener('click', () => zoomBy(1.35));
$('zoom-out').addEventListener('click', () => zoomBy(1 / 1.35));
$('reset').addEventListener('click', resetView);
map.addEventListener('wheel', event => {
  event.preventDefault();
  const bounds = map.getBoundingClientRect();
  zoomBy(Math.exp(-Math.max(-125, Math.min(125, event.deltaY)) * .003), event.clientX - bounds.left, event.clientY - bounds.top);
}, { passive: false });

let drag = null;
map.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressMapClick = false;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, panX: state.panX, panY: state.panY };
});

map.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (!suppressMapClick && Math.hypot(dx, dy) < 5) return;
  if (!suppressMapClick) {
    stopFollowing();
    map.setPointerCapture(event.pointerId);
    map.classList.add('dragging');
    suppressMapClick = true;
  }
  state.panX = drag.panX + dx;
  state.panY = drag.panY + dy;
});

function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  drag = null;
  map.classList.remove('dragging');
}

window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);

let lastFrame, lastStars = -Infinity;
function animate(time) {
  const elapsed = Math.min(50, time - (lastFrame ?? time)) / 1000;
  lastFrame = time;
  if (state.playing) state.days += elapsed * state.speed * EARTH_YEAR / 60;
  if (time - lastStars > 40) {
    paintStars(reduceMotion.matches ? 0 : time);
    lastStars = time;
  }
  drawMap();
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
