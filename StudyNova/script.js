const appData = {
  streak: 0,
  focusMinutes: 0,
  focusScore: 0,
  focusSessions: 0,
  attendance: 0,
  studyGoal: 300,
  weeklyGoalTarget: 10,
  tasks: [],
  notes: [],
  events: [],
  theme: 'light',
};

const state = {
  timerDuration: 25 * 60,
  timerRemaining: 25 * 60,
  timerMode: 'focus',
  timerActive: false,
  timerInterval: null,
  quoteIndex: 0,
  sudokuBoard: [],
  snakeInterval: null,
  snakeDirection: 'right',
  snakeSegments: [],
  snakeFood: null,
  snakeScore: 0,
  snakeSpeed: 120,
  trackerChart: null,
};

const quotes = [
  'Success starts with discipline.',
  'Small progress is still progress.',
  'Study now, shine later.',
  'Focus is the bridge between goals and success.',
  'A little every day adds up to big results.',
];

const timerMessages = [
  'Stay focused, you are doing great.',
  'Deep work builds lasting habits.',
  'Keep the momentum alive.',
  'Your future self is thankful.',
];

const quoteSlider = document.getElementById('quoteSlider');
const pageShell = document.getElementById('pageShell');
const loader = document.getElementById('loader');
const themeToggle = document.getElementById('themeToggle');
const pageBody = document.body;
const dailyStreakHero = document.getElementById('dailyStreakHero');
const focusMinutesHero = document.getElementById('focusMinutesHero');
const focusScoreToday = document.getElementById('focusScoreToday');
const dailyStreak = document.getElementById('streakCount');
const focusMinutes = document.getElementById('focusMinutes');
const liveClock = document.getElementById('liveClock');
const taskList = document.getElementById('taskList');
const notesGrid = document.getElementById('notesGrid');
const calendarGrid = document.getElementById('calendarGrid');
const calendarMonth = document.getElementById('calendarMonth');
const calendarYear = document.getElementById('calendarYear');
const eventSummary = document.getElementById('eventSummary');
const pomodoroDisplay = document.getElementById('pomodoroDisplay');
const timerRing = document.getElementById('timerRing');
const timerModeLabel = document.getElementById('timerMode');
const timerQuote = document.getElementById('timerQuote');
const focusOverlay = document.getElementById('focusOverlay');
const focusClock = document.getElementById('focusClock');
const focusQuote = document.querySelector('.focus-quote');
const focusSessionCount = document.getElementById('focusSessionCount');
const focusMinutesTotal = document.getElementById('focusMinutesTotal');
const focusTasksDone = document.getElementById('focusTasksDone');
const searchInput = document.getElementById('searchInput');
const notifCount = document.getElementById('notifCount');

const notesStorageKey = 'studySphere_notes';
const tasksStorageKey = 'studySphere_tasks';
const eventsStorageKey = 'studySphere_events';
const themeStorageKey = 'studySphere_theme';

const trackerCircleValue = (index) => {
  const circle = document.querySelectorAll('.circle-chart')[index];
  const value = Number(circle.dataset.value);
  const circumference = 2 * Math.PI * 44;
  const offset = circumference - value * circumference;
  circle.style.setProperty('--dash-offset', offset);
};

function setTheme(theme) {
  pageBody.classList.toggle('theme-dark', theme === 'dark');
  pageShell.classList.toggle('theme-dark', theme === 'dark');
  localStorage.setItem(themeStorageKey, theme);
}

function loadTheme() {
  const saved = localStorage.getItem(themeStorageKey) || appData.theme;
  setTheme(saved);
}

function showPage() {
  loader.classList.add('hidden');
  setTimeout(() => loader.remove(), 600);
  pageShell.classList.add('ready');
}

function formatTime(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function updateTimerRing() {
  const circumference = 2 * Math.PI * 100;
  const progress = state.timerRemaining / state.timerDuration;
  const offset = circumference * (1 - progress);
  timerRing.style.strokeDashoffset = offset;
}

function updatePomodoroDisplay() {
  pomodoroDisplay.textContent = formatTime(state.timerRemaining);
  timerModeLabel.textContent = state.timerMode === 'focus' ? 'Focus' : state.timerMode === 'short' ? 'Short Break' : 'Long Break';
  timerQuote.textContent = timerMessages[Math.floor(Math.random() * timerMessages.length)];
  updateTimerRing();
}

function switchTimerMode(mode) {
  state.timerMode = mode;
  if (mode === 'focus') state.timerDuration = 25 * 60;
  if (mode === 'short') state.timerDuration = 5 * 60;
  if (mode === 'long') state.timerDuration = 15 * 60;
  state.timerRemaining = state.timerDuration;
  updatePomodoroDisplay();
}

function startTimer() {
  if (state.timerActive) return;
  state.timerActive = true;
  state.timerInterval = setInterval(() => {
    if (state.timerRemaining > 0) {
      state.timerRemaining -= 1;
      updatePomodoroDisplay();
    } else {
      clearInterval(state.timerInterval);
      state.timerActive = false;
      // Track completed focus session
      if (state.timerMode === 'focus') {
        const sessionMins = Math.round(state.timerDuration / 60);
        appData.focusMinutes += sessionMins;
        appData.focusSessions += 1;
        appData.focusScore += sessionMins;
        saveFocusStats();
        updateDashboardStats();
      }
      const next = state.timerMode === 'focus' ? 'short' : 'focus';
      switchTimerMode(next);
    }
  }, 1000);
}

function saveFocusStats() {
  localStorage.setItem('studySphere_focus', JSON.stringify({
    focusMinutes: appData.focusMinutes,
    focusSessions: appData.focusSessions,
    focusScore: appData.focusScore
  }));
}

function pauseTimer() {
  clearInterval(state.timerInterval);
  state.timerActive = false;
}

function resetTimer() {
  pauseTimer();
  switchTimerMode('focus');
}

function updateClock() {
  const now = new Date();
  liveClock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  focusClock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function loadStreaks() {
  dailyStreak.textContent = appData.streak;
  if (dailyStreakHero) dailyStreakHero.textContent = appData.streak;
  if (focusMinutesHero) focusMinutesHero.textContent = appData.focusMinutes;
  if (focusScoreToday) focusScoreToday.textContent = `+${appData.focusScore} Today`;
}

function showQuoteSlide() {
  quoteSlider.innerHTML = `<div class="quote-slide">“${quotes[state.quoteIndex]}”</div>`;
}

function rotateQuotes() {
  state.quoteIndex = (state.quoteIndex + 1) % quotes.length;
  showQuoteSlide();
}

function normalizeTask(task) {
  if (typeof task === 'string') {
    return { title: task, dueDate: '', priority: 'Low', completed: false };
  }
  return {
    title: task.title || 'Untitled task',
    dueDate: task.dueDate || '',
    priority: task.priority || 'Low',
    completed: !!task.completed,
  };
}

function normalizeNote(note) {
  if (typeof note === 'string') {
    return { text: note, date: new Date().toLocaleDateString() };
  }
  return {
    text: note.text || '',
    date: note.date || new Date().toLocaleDateString(),
  };
}

function normalizeEvent(event) {
  if (typeof event === 'string') {
    return { title: event, date: new Date().toISOString().slice(0, 10) };
  }
  return {
    title: event.title || 'Study Event',
    date: event.date || new Date().toISOString().slice(0, 10),
  };
}

function saveTasks() {
  localStorage.setItem(tasksStorageKey, JSON.stringify(appData.tasks));
  updateNotifCount();
  updateDashboardStats();
}

function updateNotifCount() {
  const pending = appData.tasks.filter(t => !t.completed).length;
  if (notifCount) notifCount.textContent = pending;
}

function renderTasks(filter = '') {
  taskList.innerHTML = '';
  const filtered = appData.tasks.filter(t => t.title.toLowerCase().includes(filter.toLowerCase()));
  filtered.forEach((task, index) => {
    const item = document.createElement('li');
    item.className = 'task-card';

    const header = document.createElement('header');
    const titleContainer = document.createElement('div');
    const h4 = document.createElement('h4');
    h4.textContent = task.title;
    const p = document.createElement('p');
    p.textContent = task.dueDate ? `Due ${task.dueDate}` : 'No due date';
    titleContainer.appendChild(h4);
    titleContainer.appendChild(p);

    const tag = document.createElement('div');
    tag.className = `tag-pill ${task.priority.toLowerCase()}`;
    tag.textContent = task.priority;

    header.appendChild(titleContainer);
    header.appendChild(tag);

    const meta = document.createElement('div');
    meta.className = 'task-meta';
    const status = document.createElement('span');
    status.textContent = task.completed ? 'Completed' : 'Pending';

    const actions = document.createElement('div');
    actions.className = 'task-actions';
    const toggleBtn = document.createElement('button');
    toggleBtn.textContent = task.completed ? 'Undo' : 'Done';
    toggleBtn.onclick = () => toggleComplete(index);
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.onclick = () => deleteTask(index);

    actions.appendChild(toggleBtn);
    actions.appendChild(deleteBtn);
    meta.appendChild(status);
    meta.appendChild(actions);

    item.appendChild(header);
    item.appendChild(meta);
    taskList.appendChild(item);
  });
}

function addTask() {
  const titleInput = document.getElementById('taskTitle');
  const dateInput = document.getElementById('taskDate');
  const priorityInput = document.getElementById('taskPriority');
  const title = titleInput.value.trim();
  const dueDate = dateInput.value;
  const priority = priorityInput.value;
  if (!title) return;
  appData.tasks.unshift({ title, dueDate, priority, completed: false });
  saveTasks();
  renderTasks();
  titleInput.value = '';
  dateInput.value = '';
}

function toggleComplete(index) {
  appData.tasks[index].completed = !appData.tasks[index].completed;
  saveTasks();
  renderTasks();
}

function deleteTask(index) {
  appData.tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

function loadTasksFromStorage() {
  const saved = JSON.parse(localStorage.getItem(tasksStorageKey)) || [];
  appData.tasks = saved.map(normalizeTask);
  renderTasks();
  updateNotifCount();
}

function saveNotes() {
  localStorage.setItem(notesStorageKey, JSON.stringify(appData.notes));
}

function renderNotes(filter = '') {
  notesGrid.innerHTML = '';
  const filtered = appData.notes.filter(n => n.text.toLowerCase().includes(filter.toLowerCase()));
  if (!filtered.length) {
    notesGrid.innerHTML = '<p style="color: var(--muted);">No matching notes found. ✍️</p>';
    return;
  }
  filtered.forEach((note, index) => {
    const card = document.createElement('article');
    card.className = 'note-card';

    const textarea = document.createElement('textarea');
    textarea.rows = 5;
    textarea.value = note.text;
    textarea.addEventListener('input', () => {
      appData.notes[index].text = textarea.value;
      saveNotes();
    });

    const footer = document.createElement('footer');
    const dateSpan = document.createElement('span');
    dateSpan.textContent = note.date;

    const actions = document.createElement('div');
    actions.className = 'task-actions';
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.onclick = () => deleteNote(index);

    actions.appendChild(deleteBtn);
    footer.appendChild(dateSpan);
    footer.appendChild(actions);

    card.appendChild(textarea);
    card.appendChild(footer);
    notesGrid.appendChild(card);
  });
}

function addNote() {
  appData.notes.unshift({ text: 'New study note…', date: new Date().toLocaleDateString() });
  saveNotes();
  renderNotes();
}

function deleteNote(index) {
  appData.notes.splice(index, 1);
  saveNotes();
  renderNotes();
}

function loadNotesFromStorage() {
  const saved = JSON.parse(localStorage.getItem(notesStorageKey)) || [];
  appData.notes = saved.map(normalizeNote);
  renderNotes();
}

const currentCalendar = {
  month: new Date().getMonth(),
  year: new Date().getFullYear(),
};

function getDaysInMonth(month, year) {
  return new Date(year, month + 1, 0).getDate();
}

function renderCalendar() {
  calendarGrid.innerHTML = '';
  const date = new Date(currentCalendar.year, currentCalendar.month, 1);
  const monthName = date.toLocaleString('default', { month: 'long' });
  calendarMonth.textContent = monthName;
  calendarYear.textContent = currentCalendar.year;

  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((label) => {
    const day = document.createElement('div');
    day.className = 'calendar-day';
    day.textContent = label;
    calendarGrid.appendChild(day);
  });

  const startDay = (date.getDay() + 6) % 7;
  for (let i = 0; i < startDay; i++) {
    const blank = document.createElement('div');
    blank.className = 'calendar-cell';
    blank.textContent = '';
    calendarGrid.appendChild(blank);
  }

  const days = getDaysInMonth(currentCalendar.month, currentCalendar.year);
  const today = new Date();

  for (let day = 1; day <= days; day++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-cell';
    cell.textContent = day;
    const cellDate = `${currentCalendar.year}-${String(currentCalendar.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const event = appData.events.find((item) => item.date === cellDate);
    if (event) {
      cell.classList.add('event');
      cell.title = event.title;
    }
    if (day === today.getDate() && currentCalendar.month === today.getMonth() && currentCalendar.year === today.getFullYear()) {
      cell.classList.add('today');
    }
    calendarGrid.appendChild(cell);
  }

  renderEventSummary();
}

function renderEventSummary() {
  if (!appData.events.length) {
    eventSummary.textContent = 'No events yet. Add study sessions or deadlines to stay on track.';
    return;
  }
  eventSummary.innerHTML = '';
  appData.events
    .slice(0, 3)
    .forEach((event) => {
      const div = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = event.date;
      div.appendChild(strong);
      div.appendChild(document.createTextNode(` — ${event.title}`));
      eventSummary.appendChild(div);
    });
}

function addEvent() {
  const title = prompt('Event title');
  const date = prompt('Event date (YYYY-MM-DD)');
  if (!title || !date) return;
  appData.events.unshift({ title, date });
  localStorage.setItem(eventsStorageKey, JSON.stringify(appData.events));
  renderCalendar();
  updateDashboardStats();
}

function loadEvents() {
  const saved = JSON.parse(localStorage.getItem(eventsStorageKey)) || [];
  appData.events = saved.map(normalizeEvent);
}

function createTrackerChart() {
  const ctx = document.getElementById('trackerChart').getContext('2d');
  state.trackerChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Attendance', 'Assignments', 'Study Hours', 'Goals'],
      datasets: [{
        data: [0, 0, 0, 0],
        backgroundColor: ['#c4b5fd', '#f9a8d4', '#f3d8c6', '#a78bfa'],
        borderWidth: 0,
      }],
    },
    options: {
      cutout: '70%',
      plugins: {
        legend: { display: false },
      },
    },
  });
}

function updateDashboardStats() {
  // Calculate Assignments Progress
  const totalTasks = appData.tasks.length;
  const completedTasks = appData.tasks.filter(t => t.completed).length;
  const assignmentProgress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  // Calculate Goals Progress (based on events / target)
  const totalEvents = appData.events.length;
  const goalsProgress = appData.weeklyGoalTarget === 0 ? 0 : Math.min(100, Math.round((totalEvents / appData.weeklyGoalTarget) * 100));

  // Calculate Study Hours (Goal: appData.studyGoal)
  const studyHoursProgress = appData.studyGoal === 0 ? 0 : Math.min(100, Math.round((appData.focusMinutes / appData.studyGoal) * 100));

  // Attendance (Manual)
  const attendanceProgress = appData.attendance;

  // Overall Progress
  const overallProgress = Math.round((attendanceProgress + assignmentProgress + studyHoursProgress + goalsProgress) / 4);

  // Update Chart
  if (state.trackerChart) {
    state.trackerChart.data.datasets[0].data = [
      attendanceProgress,
      assignmentProgress,
      studyHoursProgress,
      goalsProgress
    ];
    state.trackerChart.update();
  }

  // Update Progress Circle UI
  const charts = document.querySelectorAll('.circle-chart');
  if (charts.length >= 4) {
    const vals = [attendanceProgress, assignmentProgress, studyHoursProgress, goalsProgress];
    charts.forEach((chart, i) => {
      chart.querySelector('strong').textContent = `${vals[i]}%`;
      const value = vals[i] / 100;
      const circumference = 2 * Math.PI * 44;
      const offset = circumference - value * circumference;
      chart.style.setProperty('--dash-offset', offset);
    });
  }

  // Update Hero Stats
  if (dailyStreakHero) dailyStreakHero.textContent = appData.streak;
  if (focusMinutesHero) focusMinutesHero.textContent = appData.focusMinutes;
  if (focusScoreToday) focusScoreToday.textContent = `${overallProgress}% Overall`;
  if (dailyStreak) dailyStreak.textContent = appData.streak;

  // Update Focus Overlay Stats
  if (focusSessionCount) focusSessionCount.textContent = appData.focusSessions;
  if (focusMinutesTotal) focusMinutesTotal.textContent = appData.focusMinutes;
  if (focusTasksDone) focusTasksDone.textContent = completedTasks;
}

function initStatsManager() {
  const manageBtn = document.getElementById('manageStatsBtn');
  const manager = document.getElementById('statsManager');
  const saveBtn = document.getElementById('saveStatsBtn');

  if (manageBtn) {
    manageBtn.addEventListener('click', () => {
      manager.classList.toggle('hidden');
      document.getElementById('inputAttendance').value = appData.attendance;
      document.getElementById('inputStudyGoal').value = appData.studyGoal;
      document.getElementById('inputWeeklyGoals').value = appData.weeklyGoalTarget;
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      appData.attendance = Number(document.getElementById('inputAttendance').value) || 0;
      appData.studyGoal = Number(document.getElementById('inputStudyGoal').value) || 300;
      appData.weeklyGoalTarget = Number(document.getElementById('inputWeeklyGoals').value) || 10;

      localStorage.setItem('studySphere_settings', JSON.stringify({
        attendance: appData.attendance,
        studyGoal: appData.studyGoal,
        weeklyGoalTarget: appData.weeklyGoalTarget
      }));

      manager.classList.add('hidden');
      updateDashboardStats();
    });
  }
}

function loadSettings() {
  const saved = JSON.parse(localStorage.getItem('studySphere_settings'));
  if (saved) {
    appData.attendance = saved.attendance || 0;
    appData.studyGoal = saved.studyGoal || 300;
    appData.weeklyGoalTarget = saved.weeklyGoalTarget || 10;
  }
  const focus = JSON.parse(localStorage.getItem('studySphere_focus'));
  if (focus) {
    appData.focusMinutes = focus.focusMinutes || 0;
    appData.focusSessions = focus.focusSessions || 0;
    appData.focusScore = focus.focusScore || 0;
  }
}

function initFocusMode() {
  document.getElementById('focusModeBtn').addEventListener('click', () => {
    focusOverlay.classList.add('active');
  });
  document.getElementById('closeFocus').addEventListener('click', () => {
    focusOverlay.classList.remove('active');
  });
  document.getElementById('toggleRainBtn').addEventListener('click', () => {
    focusOverlay.classList.toggle('rain-effect');
    focusQuote.textContent = focusOverlay.classList.contains('rain-effect')
      ? 'Gentle rain mode activated.'
      : 'Focus mode is calm and clear.';
  });
}

function initQuoteSlider() {
  showQuoteSlide();
  setInterval(rotateQuotes, 6000);
}

function initTasksForm() {
  document.getElementById('addTaskBtn').addEventListener('click', addTask);
}

function initPomodoroButtons() {
  document.getElementById('startTimerBtn').addEventListener('click', startTimer);
  document.getElementById('pauseTimerBtn').addEventListener('click', pauseTimer);
  document.getElementById('resetTimerBtn').addEventListener('click', resetTimer);
}

function initNotesButtons() {
  document.getElementById('newNoteBtn').addEventListener('click', addNote);
}

function initCalendarButtons() {
  document.getElementById('prevMonth').addEventListener('click', () => {
    currentCalendar.month -= 1;
    if (currentCalendar.month < 0) {
      currentCalendar.year -= 1;
      currentCalendar.month = 11;
    }
    renderCalendar();
  });
  document.getElementById('nextMonth').addEventListener('click', () => {
    currentCalendar.month += 1;
    if (currentCalendar.month > 11) {
      currentCalendar.year += 1;
      currentCalendar.month = 0;
    }
    renderCalendar();
  });
  document.getElementById('addEventBtn').addEventListener('click', addEvent);
}

function initGameTabs() {
  const tabs = document.querySelectorAll('.games-tabs .tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((item) => item.classList.remove('active'));
      tab.classList.add('active');
      cleanupGames();
      renderGame(tab.dataset.game);
    });
  });
}

function renderGame(name) {
  const container = document.getElementById('gameContent');
  container.innerHTML = '';
  if (name === 'sudoku') renderSudoku(container);
  if (name === 'snake') renderSnake(container);
  if (name === 'tictactoe') renderTicTacToe(container);
}

function renderSudoku(container) {
  const puzzle = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9],
  ];
  const game = document.createElement('div');
  game.className = 'game-box';
  game.innerHTML = `<h4 class="game-title">Sudoku Challenge</h4><div class="sudoku-grid"></div><div class="game-footer"><button class="btn btn-primary" id="sudokuValidate">Validate</button><button class="btn btn-secondary" id="sudokuRestart">Restart</button></div>`;
  container.appendChild(game);
  const grid = game.querySelector('.sudoku-grid');
  grid.innerHTML = '';
  state.sudokuBoard = JSON.parse(JSON.stringify(puzzle));

  puzzle.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      const cell = document.createElement('div');
      cell.className = 'sudoku-cell';
      if (value !== 0) {
        cell.classList.add('prefilled');
        cell.textContent = value;
      } else {
        const input = document.createElement('input');
        input.type = 'number';
        input.min = 1;
        input.max = 9;
        input.addEventListener('input', () => {
          const val = Number(input.value);
          state.sudokuBoard[rowIndex][colIndex] = val || 0;
        });
        cell.appendChild(input);
      }
      grid.appendChild(cell);
    });
  });

  game.querySelector('#sudokuValidate').addEventListener('click', () => {
    const isComplete = state.sudokuBoard.every(row => row.every(cell => cell !== 0));
    if (!isComplete) {
      alert('The board is incomplete! Please fill all cells.');
      return;
    }
    if (validateSudoku(state.sudokuBoard)) {
      alert('Congratulations! You solved it correctly.');
    } else {
      alert('There are errors on the board. Keep trying!');
    }
  });

  game.querySelector('#sudokuRestart').addEventListener('click', () => renderGame('sudoku'));
}

function validateSudoku(board) {
  const range = Array.from({ length: 9 }, (_, i) => i + 1);
  const validGroup = (group) => {
    const filtered = group.filter(Boolean);
    return filtered.length === new Set(filtered).size && filtered.every((n) => n >= 1 && n <= 9);
  };
  for (let i = 0; i < 9; i++) {
    if (!validGroup(board[i])) return false;
    if (!validGroup(board.map((row) => row[i]))) return false;
  }
  for (let br = 0; br < 3; br++) {
    for (let bc = 0; bc < 3; bc++) {
      const block = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          block.push(board[br * 3 + r][bc * 3 + c]);
        }
      }
      if (!validGroup(block)) return false;
    }
  }
  return true;
}

function renderSnake(container) {
  clearInterval(state.snakeInterval);
  const game = document.createElement('div');
  game.className = 'game-box snake-game';
  game.innerHTML = `<h4 class="game-title">Snake Game</h4><canvas id="snakeCanvas" width="320" height="320"></canvas><div class="game-footer"><span id="snakeScore">Score: 0</span><button class="btn btn-primary" id="snakeRestart">Restart</button></div>`;
  container.appendChild(game);
  const canvas = document.getElementById('snakeCanvas');
  const ctx = canvas.getContext('2d');
  const grid = 16;
  state.snakeSegments = [{ x: 8, y: 8 }];
  state.snakeDirection = 'right';
  state.snakeScore = 0;
  state.snakeFood = { x: 3, y: 3 };
  state.isSnakeActive = true;

  function draw() {
    ctx.fillStyle = '#120f21';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f3d8c6';
    ctx.fillRect(state.snakeFood.x * grid, state.snakeFood.y * grid, grid - 2, grid - 2);
    ctx.fillStyle = '#c4b5fd';
    state.snakeSegments.forEach((segment) => {
      ctx.fillRect(segment.x * grid, segment.y * grid, grid - 2, grid - 2);
    });
  }

  function moveSnake() {
    const head = { ...state.snakeSegments[0] };
    if (state.snakeDirection === 'left') head.x -= 1;
    if (state.snakeDirection === 'right') head.x += 1;
    if (state.snakeDirection === 'up') head.y -= 1;
    if (state.snakeDirection === 'down') head.y += 1;
    if (head.x < 0 || head.x >= canvas.width / grid || head.y < 0 || head.y >= canvas.height / grid) {
      return endSnake();
    }
    if (state.snakeSegments.some((segment) => segment.x === head.x && segment.y === head.y)) {
      return endSnake();
    }
    state.snakeSegments.unshift(head);
    if (head.x === state.snakeFood.x && head.y === state.snakeFood.y) {
      state.snakeScore += 5;
      document.getElementById('snakeScore').textContent = `Score: ${state.snakeScore}`;
      placeFood();
    } else {
      state.snakeSegments.pop();
    }
    draw();
  }

  function placeFood() {
    state.snakeFood = {
      x: Math.floor(Math.random() * (canvas.width / grid)),
      y: Math.floor(Math.random() * (canvas.height / grid)),
    };
  }

  function endSnake() {
    clearInterval(state.snakeInterval);
    alert(`Game over! Your score is ${state.snakeScore}`);
  }

  function resetSnake() {
    clearInterval(state.snakeInterval);
    state.snakeSegments = [{ x: 8, y: 8 }];
    state.snakeDirection = 'right';
    state.snakeScore = 0;
    document.getElementById('snakeScore').textContent = 'Score: 0';
    placeFood();
    draw();
    state.snakeInterval = setInterval(moveSnake, state.snakeSpeed);
  }

  game.querySelector('#snakeRestart').addEventListener('click', resetSnake);
  resetSnake();
}

function handleSnakeKeys(event) {
  if (!state.isSnakeActive || !document.getElementById('snakeCanvas')) return;
  const key = event.key;
  if (key === 'ArrowUp' && state.snakeDirection !== 'down') state.snakeDirection = 'up';
  if (key === 'ArrowDown' && state.snakeDirection !== 'up') state.snakeDirection = 'down';
  if (key === 'ArrowLeft' && state.snakeDirection !== 'right') state.snakeDirection = 'left';
  if (key === 'ArrowRight' && state.snakeDirection !== 'left') state.snakeDirection = 'right';
}

document.addEventListener('keydown', handleSnakeKeys);

function cleanupGames() {
  clearInterval(state.snakeInterval);
  state.isSnakeActive = false;
}

function renderTicTacToe(container) {
  const game = document.createElement('div');
  game.className = 'game-box';
  game.innerHTML = `<h4 class="game-title">Tic Tac Toe</h4><div class="tictactoe-board"></div><div class="game-footer"><span id="ticStatus">Player X turn</span><button class="btn btn-primary" id="ticRestart">Reset</button></div>`;
  container.appendChild(game);
  const boardEl = game.querySelector('.tictactoe-board');
  const status = document.getElementById('ticStatus');
  let board = Array(9).fill('');
  let current = 'X';

  function updateBoard() {
    boardEl.innerHTML = '';
    board.forEach((value, index) => {
      const cell = document.createElement('div');
      cell.className = 'tictactoe-cell';
      cell.textContent = value;
      cell.addEventListener('click', () => {
        if (value || checkWinner()) return;
        board[index] = current;
        current = current === 'X' ? 'O' : 'X';
        status.textContent = `Player ${current} turn`;
        const winner = checkWinner();
        if (winner) {
          status.textContent = `${winner} wins!`;
        } else if (!board.includes('')) {
          status.textContent = 'Draw!';
        }
        updateBoard();
      });
      boardEl.appendChild(cell);
    });
  }

  function checkWinner() {
    const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    for (const [a, b, c] of lines) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
    }
    return null;
  }

  game.querySelector('#ticRestart').addEventListener('click', () => {
    board = Array(9).fill('');
    current = 'X';
    status.textContent = 'Player X turn';
    updateBoard();
  });

  updateBoard();
}

function initApp() {
  loadSettings();
  loadTheme();
  loadStreaks();
  rotateQuotes();
  setInterval(updateClock, 1000);
  initTasksForm();
  initPomodoroButtons();
  initNotesButtons();
  initCalendarButtons();
  initQuoteSlider();
  initFocusMode();
  initGameTabs();
  initStatsManager();
  createTrackerChart();
  loadTasksFromStorage();
  loadNotesFromStorage();
  loadEvents();
  renderCalendar();
  updatePomodoroDisplay();
  updateDashboardStats();
  renderGame('sudoku');
  showPage();

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      renderTasks(val);
      renderNotes(val);
    });
  }
}

themeToggle.addEventListener('click', () => {
  const isDark = pageBody.classList.contains('theme-dark');
  setTheme(isDark ? 'light' : 'dark');
});

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

window.addEventListener('scroll', () => {
  const hero = document.querySelector('.hero-panel');
  if (hero) hero.style.transform = `translateY(${window.scrollY * 0.02}px)`;
});

window.toggleComplete = toggleComplete;
window.deleteTask = deleteTask;
window.deleteNote = deleteNote;
window.renderGame = renderGame;
window.renderCalendar = renderCalendar;
window.addTask = addTask;
window.addNote = addNote;
window.addEvent = addEvent;
window.startTimer = startTimer;
window.pauseTimer = pauseTimer;
window.resetTimer = resetTimer;
