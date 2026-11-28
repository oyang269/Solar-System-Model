'use strict';

const accountKey = 'nexora.accounts.v1';
const sessionKey = 'nexora.session.v1';
const durations = { focus: 1500000, break: 300000 };
const freshTimer = () => ({ mode: 'focus', remaining: durations.focus, deadline: null });

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function makeProfile(year = Number(read('nexora.preview-year', 7))) {
  return {
    year, coins: 100, xp: 0, eggs: 0, pets: [], equipped: null, tasks: [],
    timer: freshTimer(), materials: [], completed: {}, totals: {}, daily: {}, claimed: {}, messages: []
  };
}

function accountPage(mode, destination = '') {
  const url = new URL(mode === 'signup' ? './signup.html' : './login.html', location.href);
  if (destination) url.searchParams.set('next', destination);
  return url;
}

function dashboardPage(destination = '') {
  const relative = location.protocol === 'file:' ? './index.html' : './';
  const url = new URL(relative, location.href);
  // Only internal hash routes can become return destinations.
  if (/^#(?:home|nessie|missions|goals|leaderboard|science|math|english|history|geography|django)(?:\/[a-z][a-z0-9-]*)?$/.test(destination)) {
    url.hash = destination;
  }
  return url;
}
