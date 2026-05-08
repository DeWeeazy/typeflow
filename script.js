'use strict';

const texts = {
  lv: [
    'Ziemeļblāzma dejoja pāri nakts debesīm, krāsojot kluso ainavu zaļos un violetos toņos.',
    'Ātra rakstīšana prasa mierīgu prātu, precīzus pirkstus un regulāru treniņu katru dienu.',
    'Tehnoloģijas maina pasauli, bet uzmanība un pacietība palīdz sasniegt labākus rezultātus.'
  ],
  en: [
    'The aurora borealis danced across the night sky, painting green and purple colors above the mountains.',
    'Fast typing requires a calm mind, accurate fingers and regular practice every single day.',
    'Modern technology changes the world, but focus and patience still create better results.'
  ]
};

const $ = (id) => document.getElementById(id);

const textDisplay = $('textDisplay');
const typingInput = $('typingInput');
const timerEl = $('timer');
const wpmEl = $('wpm');
const accuracyEl = $('accuracy');
const errorsEl = $('errors');
const statusEl = $('status');
const languageEl = $('language');
const startBtn = $('startBtn');
const pauseBtn = $('pauseBtn');
const resumeBtn = $('resumeBtn');
const restartBtn = $('restartBtn');
const settingsBtn = $('settingsBtn');
const leaderboardList = $('leaderboardList');
const bestWpmEl = $('bestWpm');
const bestAccuracyEl = $('bestAccuracy');
const timeButtons = document.querySelectorAll('.time-btn');

let selectedTime = 30;
let timeLeft = 30;
let currentText = '';
let intervalId = null;
let running = false;
let paused = false;
let startedAt = 0;
let errorCount = 0;

let bestWpm = Number(localStorage.getItem('typeflowBestWpm') || 0);
let bestAccuracy = Number(localStorage.getItem('typeflowBestAccuracy') || 0);
bestWpmEl.textContent = bestWpm;
bestAccuracyEl.textContent = bestAccuracy + '%';

function pickText() {
  const list = texts[languageEl.value] || texts.lv;
  currentText = list[Math.floor(Math.random() * list.length)];
}

function drawText() {
  textDisplay.innerHTML = '';
  for (let i = 0; i < currentText.length; i++) {
    const span = document.createElement('span');
    span.textContent = currentText[i];
    if (i === 0) span.className = 'current';
    textDisplay.appendChild(span);
  }
}

function clearTimer() {
  if (intervalId !== null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function resetTest() {
  clearTimer();
  running = false;
  paused = false;
  errorCount = 0;
  timeLeft = selectedTime;
  pickText();
  drawText();
  typingInput.value = '';
  typingInput.disabled = true;
  timerEl.textContent = timeLeft;
  wpmEl.textContent = '0';
  accuracyEl.textContent = '100%';
  errorsEl.textContent = '0';
  statusEl.textContent = 'Spied Start, lai sāktu.';
}

function startTest() {
  resetTest();
  running = true;
  paused = false;
  startedAt = Date.now();
  typingInput.disabled = false;
  typingInput.focus();
  statusEl.textContent = 'Tests notiek...';

  intervalId = setInterval(() => {
    if (paused || !running) return;
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    timeLeft = Math.max(0, selectedTime - elapsed);
    timerEl.textContent = timeLeft;
    updateStats();
    if (timeLeft <= 0) finishTest();
  }, 250);
}

function pauseTest() {
  if (!running || paused) return;
  paused = true;
  typingInput.disabled = true;
  statusEl.textContent = 'Pauze.';
}

function resumeTest() {
  if (!running || !paused) return;
  const passed = selectedTime - timeLeft;
  startedAt = Date.now() - passed * 1000;
  paused = false;
  typingInput.disabled = false;
  typingInput.focus();
  statusEl.textContent = 'Tests turpinās...';
}

function finishTest() {
  if (!running) return;
  clearTimer();
  running = false;
  paused = false;
  typingInput.disabled = true;
  updateColors();
  updateStats();
  statusEl.textContent = 'Tests pabeigts!';

  const wpm = Number(wpmEl.textContent);
  const acc = Number(accuracyEl.textContent.replace('%', ''));

  if (wpm > bestWpm) {
    bestWpm = wpm;
    localStorage.setItem('typeflowBestWpm', String(bestWpm));
    bestWpmEl.textContent = bestWpm;
  }
  if (acc > bestAccuracy) {
    bestAccuracy = acc;
    localStorage.setItem('typeflowBestAccuracy', String(bestAccuracy));
    bestAccuracyEl.textContent = bestAccuracy + '%';
  }
  addLeaderboard(wpm);
}

function updateColors() {
  const typed = typingInput.value;
  const spans = textDisplay.querySelectorAll('span');
  errorCount = 0;

  spans.forEach((span, index) => {
    span.className = '';
    const typedChar = typed[index];
    if (typedChar === undefined) {
      if (index === typed.length) span.className = 'current';
    } else if (typedChar === currentText[index]) {
      span.className = 'correct';
    } else {
      span.className = 'wrong';
      errorCount++;
    }
  });

  errorsEl.textContent = errorCount;
}

function updateStats() {
  const typed = typingInput.value.length;
  const elapsedSeconds = Math.max(1, selectedTime - timeLeft);
  const minutes = elapsedSeconds / 60;
  const correctChars = Math.max(0, typed - errorCount);
  const wpm = Math.round((correctChars / 5) / minutes);
  const accuracy = typed === 0 ? 100 : Math.round((correctChars / typed) * 100);
  wpmEl.textContent = String(Math.max(0, wpm));
  accuracyEl.textContent = Math.max(0, accuracy) + '%';
}

function addLeaderboard(wpm) {
  if (wpm <= 0) return;
  const li = document.createElement('li');
  li.innerHTML = '<span>You</span><b>' + wpm + ' WPM</b>';
  leaderboardList.prepend(li);
  while (leaderboardList.children.length > 5) leaderboardList.lastChild.remove();
}

typingInput.addEventListener('input', () => {
  if (!running || paused) return;
  updateColors();
  updateStats();
  if (typingInput.value.length >= currentText.length) finishTest();
});

startBtn.addEventListener('click', startTest);
pauseBtn.addEventListener('click', pauseTest);
resumeBtn.addEventListener('click', resumeTest);
restartBtn.addEventListener('click', startTest);
settingsBtn.addEventListener('click', () => $('settings').scrollIntoView({ behavior: 'smooth' }));
languageEl.addEventListener('change', resetTest);

timeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    timeButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedTime = Number(btn.dataset.time);
    resetTest();
  });
});

resetTest();
