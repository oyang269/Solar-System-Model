'use strict';

// Paste the public Solar System Vercel URL here, for example "https://your-project.vercel.app".
const SOLAR_SYSTEM_URL = 'https://my-solar-system-umber.vercel.app/';

const byId = id => document.getElementById(id);
const views = [...document.querySelectorAll('.view')];
const navigation = [...document.querySelectorAll('[data-route]')];
let activeView;

function showView(moveFocus = false) {
  const requested = location.hash.slice(1);
  const nextView = views.find(view => view.id === requested) || views[0];
  if (nextView === activeView) return;

  activeView = nextView;
  for (const view of views) view.hidden = view !== activeView;
  for (const link of navigation) {
    if (link.dataset.route === activeView.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (activeView.id === 'science') loadSolarLab();
  if (moveFocus) {
    activeView.querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function loadSolarLab() {
  const frame = byId('solar-frame');
  if (frame.hasAttribute('src')) return;
  const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const url = SOLAR_SYSTEM_URL.trim() || (local ? '../solar-system/index.html' : '');
  if (!url) return;

  frame.src = url;
  frame.hidden = false;
  byId('solar-link').href = url;
  byId('solar-link').hidden = false;
  byId('lab-placeholder').hidden = true;
}

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the current session usable when browser storage is unavailable.
  }
}

const timerKey = 'study-hub.timer';
const durations = { focus: 25 * 60 * 1000, break: 5 * 60 * 1000 };
const timerModes = [...document.querySelectorAll('[data-timer]')];
const timer = readStorage(timerKey, { mode: 'focus', remaining: durations.focus, deadline: null });

function timeLeft(now) {
  return timer.deadline === null ? timer.remaining : Math.max(0, timer.deadline - now);
}

function renderTimer(now = Date.now()) {
  const remaining = timeLeft(now);
  if (remaining === 0 && timer.deadline !== null) {
    timer.remaining = 0;
    timer.deadline = null;
    writeStorage(timerKey, timer);
    byId('timer-status').textContent = timer.mode === 'focus'
      ? 'Focus session complete. Select Break when you’re ready.'
      : 'Break complete. Select Focus when you’re ready.';
  }

  const seconds = Math.ceil(remaining / 1000);
  byId('clock').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  byId('timer-toggle').textContent = timer.deadline === null ? 'Start' : 'Pause';
  for (const button of timerModes) button.setAttribute('aria-pressed', button.dataset.timer === timer.mode);
}

function resetTimer(mode = timer.mode) {
  Object.assign(timer, { mode, remaining: durations[mode], deadline: null });
  byId('timer-status').textContent = '';
  writeStorage(timerKey, timer);
  renderTimer();
}

for (const button of timerModes) {
  button.addEventListener('click', () => {
    if (timer.mode !== button.dataset.timer) resetTimer(button.dataset.timer);
  });
}

byId('timer-toggle').addEventListener('click', () => {
  const now = Date.now();
  renderTimer(now);
  if (timer.deadline === null) {
    if (timer.remaining === 0) timer.remaining = durations[timer.mode];
    timer.deadline = now + timer.remaining;
    byId('timer-status').textContent = '';
  } else {
    timer.remaining = timeLeft(now);
    timer.deadline = null;
  }
  writeStorage(timerKey, timer);
  renderTimer(now);
});
byId('timer-reset').addEventListener('click', () => resetTimer());
renderTimer();
setInterval(renderTimer, 250);

const tasksKey = 'study-hub.tasks';
const tasks = readStorage(tasksKey, []);

function renderProgress() {
  const completed = tasks.filter(task => task.done).length;
  byId('task-progress').textContent = tasks.length ? completed + ' of ' + tasks.length + ' complete' : 'Add your first study task.';
}

function renderTasks() {
  const list = byId('tasks');
  list.replaceChildren(...tasks.map((task, index) => {
    const item = document.createElement('li');
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      writeStorage(tasksKey, tasks);
      renderProgress();
    });
    label.append(checkbox, task.text);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove task: ' + task.text);
    remove.addEventListener('click', () => {
      tasks.splice(index, 1);
      writeStorage(tasksKey, tasks);
      renderTasks();
      const nextButton = list.children[Math.min(index, tasks.length - 1)]?.querySelector('button');
      (nextButton || byId('task-input')).focus();
    });
    item.append(label, remove);
    return item;
  }));
  renderProgress();
}

byId('task-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = byId('task-input');
  const text = input.value.trim();
  if (!text) {
    input.value = '';
    input.reportValidity();
    return;
  }
  tasks.push({ text, done: false });
  writeStorage(tasksKey, tasks);
  renderTasks();
  input.value = '';
  input.focus();
});
renderTasks();

const questions = [
  {
    prompt: 'Which of these is a rocky, terrestrial planet?',
    choices: ['Earth', 'Jupiter', 'Neptune'],
    answer: 0,
    explanation: 'Earth has a solid, rocky surface with oceans and continents.'
  },
  {
    prompt: 'Which planet is classified as a gas giant?',
    choices: ['Mars', 'Uranus', 'Jupiter'],
    answer: 2,
    explanation: 'Jupiter is a gas giant made mostly of hydrogen and helium. Uranus is an ice giant.'
  },
  {
    prompt: 'What does True Scale Preview represent with the same scale?',
    choices: ['Planet temperatures and moon counts', 'Planet diameters and orbital distances', 'Rotation periods and orbital periods'],
    answer: 1,
    explanation: 'True Scale Preview uses the same conversion from kilometres to pixels for diameters and distances.'
  },
  {
    prompt: 'Which planet completes one trip around the Sun fastest?',
    choices: ['Earth', 'Saturn', 'Mercury'],
    answer: 2,
    explanation: 'Mercury has the shortest orbital period of the eight planets, about 88 Earth days.'
  },
  {
    prompt: 'What are Saturn’s rings mostly made of?',
    choices: ['Pieces of ice, with some rock and dust', 'A solid sheet of metal', 'Clouds of methane gas'],
    answer: 0,
    explanation: 'Saturn’s rings contain countless individual pieces of ice, some mixed with rock and dust.'
  }
];

const quiz = byId('quiz');
const quizFields = questions.map(({ prompt, choices }, index) => {
  const field = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = (index + 1) + '. ' + prompt;
  field.append(legend);
  choices.forEach((choice, optionIndex) => {
    const label = document.createElement('label');
    label.className = 'quiz-option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'question-' + index;
    input.value = optionIndex;
    input.required = true;
    label.append(input, choice);
    field.append(label);
  });
  const feedback = document.createElement('p');
  feedback.className = 'quiz-feedback';
  feedback.id = 'feedback-' + index;
  field.setAttribute('aria-describedby', feedback.id);
  field.append(feedback);
  return { field, feedback };
});
byId('quiz-questions').append(...quizFields.map(({ field }) => field));

quiz.addEventListener('submit', event => {
  event.preventDefault();
  const answers = new FormData(quiz);
  let score = 0;
  questions.forEach(({ answer, choices, explanation }, index) => {
    const { field, feedback } = quizFields[index];
    const correct = answers.get('question-' + index) === String(answer);
    if (correct) score++;
    field.dataset.result = correct ? 'correct' : 'incorrect';
    feedback.textContent = (correct ? 'Correct. ' : 'Correct answer: ' + choices[answer] + '. ') + explanation;
  });
  byId('quiz-score').textContent = 'Score: ' + score + ' out of ' + questions.length + '.';
});

function clearQuizFeedback() {
  byId('quiz-score').textContent = '';
  for (const { field, feedback } of quizFields) {
    delete field.dataset.result;
    feedback.textContent = '';
  }
}

quiz.addEventListener('reset', clearQuizFeedback);
quiz.addEventListener('change', clearQuizFeedback);
showView();
window.addEventListener('hashchange', () => showView(true));
