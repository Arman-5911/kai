const titles = {
  dashboard: ['Dashboard', 'Your full Monk Mode control center.'],
  routine: ['Daily Routine', 'Follow the day in realistic order.'],
  timer: ['Focus Timer', 'Start deep work without distractions.'],
  roadmap: ['Coding Roadmap', 'Your 6-month developer path.'],
  reminders: ['Reminders', 'Browser notifications for important tasks.'],
  projects: ['Projects', 'Build real work continuously.'],
  money: ['Money Tracker', 'Build financial discipline slowly.'],
  japanese: ['Japanese Practice', 'Small daily steps for Japan goal.'],
  goals: ['Weekly Goals', 'Keep your week focused.'],
  rules: ['Monk Mode Rules', 'Protect attention and energy.'],
  reflection: ['Night Reflection', 'Review, correct and plan.'],
  analytics: ['Analytics', 'Track progress, XP and focus.'],
  focusmode: ['Focus Mode', 'Minimal distraction-free environment.']
};

const tasks = [
  ['5:30 AM', 'Wake Up', 'No phone. Drink water, face wash, 5 min stretching.', 'Morning'],
  ['5:45 AM', 'Mind Activation', '10 min walk/light exercise, 5 min deep breathing, choose today mission.', 'Morning'],
  ['6:00 AM', 'Deep Study Session #1', 'Coding fundamentals, DSA, web development, or college study. 50/10 Pomodoro.', 'Deep Work'],
  ['7:30 AM', 'Breakfast + Ready', 'Eat properly and prepare for college.', 'Morning'],
  ['College', 'Active Learning', 'Take notes, ask questions, understand concepts. Do not only give attendance.', 'College'],
  ['Free Time', 'Useful Revision', 'Revise coding notes and Japanese vocabulary.', 'College'],
  ['Avoid', 'Distraction Control', 'Avoid random scrolling, gossip groups, and daily canteen wasting.', 'Discipline'],
  ['5:00 PM', 'Workout / Walk', '30–45 min pushups, squats, running, or walking.', 'Fitness'],
  ['6:00 PM', 'Deep Work Session #2', 'Income-building coding time. Build projects and portfolio skills.', 'Deep Work'],
  ['8:00 PM', 'Japanese Practice', 'Hiragana, Katakana, basic phrases, and Japan-related vocabulary.', 'Japanese'],
  ['9:00 PM', 'Planning + Reflection', 'Write what you learned, what you wasted, and tomorrow target.', 'Reflection'],
  ['9:30 PM', 'Light Learning', 'Read tech, finance, productivity, or psychology. Avoid toxic content.', 'Learning'],
  ['10:30 PM', 'Sleep', 'Minimum 7 hours. Sleep discipline = brain performance.', 'Recovery']
];

const quotes = [
  'Discipline creates freedom.',
  'Small progress daily becomes massive growth.',
  'Focus on systems, not motivation.',
  'Deep work beats shallow effort.',
  'Your future is built by today decisions.'
];

const kanaQuiz = [
  { q: 'あ', a: 'a' },
  { q: 'い', a: 'i' },
  { q: 'う', a: 'u' },
  { q: 'え', a: 'e' },
  { q: 'お', a: 'o' },
  { q: 'か', a: 'ka' },
  { q: 'き', a: 'ki' },
  { q: 'く', a: 'ku' },
  { q: 'け', a: 'ke' },
  { q: 'こ', a: 'ko' }
];

let timerSeconds = 50 * 60;
let timerInterval = null;
let xp = Number(localStorage.getItem('mm_xp')) || 0;
let currentKana = kanaQuiz[Math.floor(Math.random() * kanaQuiz.length)];

const $ = id => document.getElementById(id);

function openPage(id, btn) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  $(id).classList.add('active');

  document.querySelectorAll('.nav button').forEach(button => button.classList.remove('active'));
  btn.classList.add('active');

  $('pageTitle').textContent = titles[id][0];
  $('pageSub').textContent = titles[id][1];

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleTheme() {
  document.body.classList.toggle('dark');

  const dark = document.body.classList.contains('dark');
  localStorage.setItem('mm_theme', dark ? 'dark' : 'light');

  $('themeBtn').textContent = dark ? '☀️ Light Mode' : '🌙 Dark Mode';
}

function loadTheme() {
  const theme = localStorage.getItem('mm_theme');

  if (theme === 'dark') {
    document.body.classList.add('dark');
  }

  $('themeBtn').textContent = document.body.classList.contains('dark') ? '☀️ Light Mode' : '🌙 Dark Mode';
}

function loadTasks() {
  const saved = JSON.parse(localStorage.getItem('mm_tasks')) || [];
  $('taskList').innerHTML = '';

  tasks.forEach((task, index) => {
    const checked = saved[index] || false;
    const div = document.createElement('div');

    div.className = 'task' + (checked ? ' done' : '');
    div.innerHTML = `
      <div class="time">${task[0]}</div>
      <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleTask(${index}, this)">
      <div>
        <h3>${task[1]}</h3>
        <p>${task[2]}</p>
      </div>
      <span class="pill">${task[3]}</span>
    `;

    $('taskList').appendChild(div);
  });

  updateProgress();
}

function toggleTask(index, box) {
  const saved = JSON.parse(localStorage.getItem('mm_tasks')) || [];
  saved[index] = box.checked;

  localStorage.setItem('mm_tasks', JSON.stringify(saved));

  box.closest('.task').classList.toggle('done', box.checked);

  updateProgress();
  updateStreak();

  if (box.checked) {
    addXP(15);
  }
}

function updateProgress() {
  const saved = JSON.parse(localStorage.getItem('mm_tasks')) || [];
  const completed = saved.filter(Boolean).length;
  const total = tasks.length;
  const percent = Math.round((completed / total) * 100);

  $('progressText').textContent = percent + '%';
  $('completedText').textContent = completed + '/' + total;
  $('progressFill').style.width = percent + '%';

  $('levelText').textContent =
    percent >= 90 ? 'Warrior' :
    percent >= 65 ? 'Builder' :
    percent >= 35 ? 'Focused' :
    'Beginner';
}

function updateStreak() {
  const saved = JSON.parse(localStorage.getItem('mm_tasks')) || [];
  const percent = Math.round((saved.filter(Boolean).length / tasks.length) * 100);
  const today = new Date().toDateString();
  const lastDate = localStorage.getItem('mm_lastDoneDate');
  let streak = Number(localStorage.getItem('mm_streak')) || 0;

  if (percent >= 80 && lastDate !== today) {
    streak++;
    localStorage.setItem('mm_streak', streak);
    localStorage.setItem('mm_lastDoneDate', today);
  }

  $('streakText').textContent = streak;
}

function resetDailyOnly() {
  if (!confirm('Reset today tasks and reflection?')) return;

  localStorage.removeItem('mm_tasks');
  localStorage.removeItem('mm_learned');
  localStorage.removeItem('mm_wasted');
  localStorage.removeItem('mm_target');

  $('learned').value = '';
  $('wasted').value = '';
  $('target').value = '';

  loadTasks();
}

function saveMission() {
  const text = $('missionInput').value.trim();

  if (!text) {
    alert('Write today mission first.');
    return;
  }

  localStorage.setItem('mm_mission', text);
  $('missionView').textContent = text;
}

function saveReflection() {
  localStorage.setItem('mm_learned', $('learned').value);
  localStorage.setItem('mm_wasted', $('wasted').value);
  localStorage.setItem('mm_target', $('target').value);

  alert('Reflection saved.');
}

function updateTimerView() {
  const min = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const sec = String(timerSeconds % 60).padStart(2, '0');
  const timeText = min + ':' + sec;

  if ($('timerDisplay')) {
    $('timerDisplay').textContent = timeText;
  }

  if ($('focusTimerDisplay')) {
    $('focusTimerDisplay').textContent = timeText;
  }
}

function saveFocusTask() {
  const task = $('focusTaskInput').value.trim();

  if (!task) {
    alert('Write your focus task first.');
    return;
  }

  localStorage.setItem('mm_focus_task', task);
  $('focusTaskView').textContent = task;
  $('focusTaskInput').value = '';
}

function startTimer() {
  if (timerInterval) return;

  timerInterval = setInterval(() => {
    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;

      alert('Focus session completed! Write what you completed.');

      addXP(25);

      const sessions = Number(localStorage.getItem('mm_focus_sessions')) || 0;
      localStorage.setItem('mm_focus_sessions', sessions + 1);
      $('focusSessions').textContent = sessions + 1;

      return;
    }

    timerSeconds--;
    updateTimerView();
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetTimer() {
  pauseTimer();
  timerSeconds = 50 * 60;
  updateTimerView();
}

function requestNotificationPermission() {
  if (!('Notification' in window)) {
    alert('Your browser does not support notifications.');
    return;
  }

  Notification.requestPermission().then(permission => {
    alert(permission === 'granted' ? 'Notifications allowed.' : 'Notifications not allowed.');
  });
}

function addReminder() {
  const text = $('reminderText').value.trim();
  const time = $('reminderTime').value;

  if (!text || !time) {
    alert('Write reminder task and time.');
    return;
  }

  const reminders = JSON.parse(localStorage.getItem('mm_reminders')) || [];
  reminders.push({ text, time, lastDate: '' });

  localStorage.setItem('mm_reminders', JSON.stringify(reminders));

  $('reminderText').value = '';
  $('reminderTime').value = '';

  renderReminders();
}

function renderReminders() {
  const reminders = JSON.parse(localStorage.getItem('mm_reminders')) || [];

  $('reminderList').innerHTML = reminders.length ? '' : '<p>No reminders added yet.</p>';

  reminders.forEach((reminder, index) => {
    $('reminderList').innerHTML += `
      <div class="list-item">
        <span>
          <b>${reminder.time}</b><br>
          ${reminder.text}
        </span>
        <button class="small-btn btn-red" onclick="deleteReminder(${index})">Delete</button>
      </div>
    `;
  });
}

function deleteReminder(index) {
  const reminders = JSON.parse(localStorage.getItem('mm_reminders')) || [];
  reminders.splice(index, 1);

  localStorage.setItem('mm_reminders', JSON.stringify(reminders));
  renderReminders();
}

function checkReminders() {
  const reminders = JSON.parse(localStorage.getItem('mm_reminders')) || [];
  const now = new Date();
  const currentTime = now.toTimeString().slice(0, 5);
  const today = now.toDateString();
  let changed = false;

  reminders.forEach(reminder => {
    if (reminder.time === currentTime && reminder.lastDate !== today) {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Monk Mode Reminder 🔔', { body: reminder.text });
      } else {
        alert('Reminder: ' + reminder.text);
      }

      reminder.lastDate = today;
      changed = true;
    }
  });

  if (changed) {
    localStorage.setItem('mm_reminders', JSON.stringify(reminders));
  }
}

setInterval(checkReminders, 30000);

function addProject() {
  const name = $('projectInput').value.trim();
  const status = $('projectStatus').value;

  if (!name) {
    alert('Write project name.');
    return;
  }

  const projects = JSON.parse(localStorage.getItem('mm_projects')) || [];
  projects.push({ name, status });

  localStorage.setItem('mm_projects', JSON.stringify(projects));

  $('projectInput').value = '';
  renderProjects();
}

function renderProjects() {
  const projects = JSON.parse(localStorage.getItem('mm_projects')) || [];

  $('projectList').innerHTML = projects.length ? '' : '<p>No projects added yet.</p>';

  projects.forEach((project, index) => {
    $('projectList').innerHTML += `
      <div class="list-item">
        <span>
          <b>${project.name}</b><br>
          ${project.status}
        </span>
        <button class="small-btn btn-red" onclick="deleteProject(${index})">Delete</button>
      </div>
    `;
  });
}

function deleteProject(index) {
  const projects = JSON.parse(localStorage.getItem('mm_projects')) || [];
  projects.splice(index, 1);

  localStorage.setItem('mm_projects', JSON.stringify(projects));
  renderProjects();
}

function addSaving() {
  const amount = Number($('savingInput').value);

  if (!amount || amount < 1) {
    alert('Enter valid amount.');
    return;
  }

  const total = Number(localStorage.getItem('mm_savings')) || 0;
  localStorage.setItem('mm_savings', total + amount);

  const transactions = JSON.parse(localStorage.getItem('mm_transactions')) || [];
  transactions.unshift({
    type: 'Saving',
    title: 'Money Added',
    amount,
    date: new Date().toLocaleDateString('en-IN')
  });

  localStorage.setItem('mm_transactions', JSON.stringify(transactions));

  $('savingInput').value = '';

  renderSavings();
  renderTransactions();
}

function addExpense() {
  const title = $('expenseTitle').value.trim();
  const amount = Number($('expenseInput').value);

  if (!title || !amount || amount < 1) {
    alert('Enter valid expense title and amount.');
    return;
  }

  const spent = Number(localStorage.getItem('mm_spent')) || 0;
  localStorage.setItem('mm_spent', spent + amount);

  const transactions = JSON.parse(localStorage.getItem('mm_transactions')) || [];
  transactions.unshift({
    type: 'Expense',
    title,
    amount,
    date: new Date().toLocaleDateString('en-IN')
  });

  localStorage.setItem('mm_transactions', JSON.stringify(transactions));

  $('expenseTitle').value = '';
  $('expenseInput').value = '';

  renderSavings();
  renderTransactions();
}

function renderSavings() {
  const savings = Number(localStorage.getItem('mm_savings')) || 0;
  const spent = Number(localStorage.getItem('mm_spent')) || 0;
  const balance = savings - spent;

  $('savingView').textContent = savings;
  $('spentView').textContent = spent;
  $('balanceView').textContent = balance;

  $('moneyStatus').textContent =
    balance >= 2000 ? 'Strong' :
    balance >= 500 ? 'Stable' :
    'Low';
}

function renderTransactions() {
  const transactions = JSON.parse(localStorage.getItem('mm_transactions')) || [];

  $('transactionList').innerHTML = transactions.length ? '' : '<p>No transactions yet.</p>';

  transactions.forEach(transaction => {
    $('transactionList').innerHTML += `
      <div class="list-item">
        <span>
          <b>${transaction.title}</b><br>
          ${transaction.date} • ${transaction.type}
        </span>
        <span style="font-weight:900; color:${transaction.type === 'Saving' ? 'var(--green)' : 'var(--red)'};">
          ${transaction.type === 'Saving' ? '+' : '-'}₹${transaction.amount}
        </span>
      </div>
    `;
  });
}

function addGoal() {
  const goal = $('goalInput').value.trim();

  if (!goal) {
    alert('Write a goal.');
    return;
  }

  const goals = JSON.parse(localStorage.getItem('mm_goals')) || [];
  goals.push(goal);

  localStorage.setItem('mm_goals', JSON.stringify(goals));

  $('goalInput').value = '';
  renderGoals();
}

function renderGoals() {
  const goals = JSON.parse(localStorage.getItem('mm_goals')) || [];

  $('goalList').innerHTML = goals.length ? '' : '<p>No weekly goals added yet.</p>';

  goals.forEach((goal, index) => {
    $('goalList').innerHTML += `
      <div class="list-item">
        <span>${goal}</span>
        <button class="small-btn btn-red" onclick="deleteGoal(${index})">Delete</button>
      </div>
    `;
  });
}

function deleteGoal(index) {
  const goals = JSON.parse(localStorage.getItem('mm_goals')) || [];
  goals.splice(index, 1);

  localStorage.setItem('mm_goals', JSON.stringify(goals));
  renderGoals();
}

function addWater() {
  const amount = Number($('waterInput').value);

  if (!amount || amount <= 0) {
    alert('Enter valid water amount.');
    return;
  }

  const total = Number(localStorage.getItem('mm_water')) || 0;
  localStorage.setItem('mm_water', total + amount);

  $('waterInput').value = '';

  renderWater();
  addXP(5);
}

function renderWater() {
  $('waterView').textContent = Number(localStorage.getItem('mm_water')) || 0;
}

function addXP(value) {
  xp += value;
  localStorage.setItem('mm_xp', xp);
  renderXP();
}

function renderXP() {
  $('xpView').textContent = xp;

  let level = 'Beginner';
  let fill = 10;

  if (xp >= 1000) {
    level = 'Elite Monk';
    fill = 100;
  } else if (xp >= 700) {
    level = 'Warrior';
    fill = 80;
  } else if (xp >= 400) {
    level = 'Builder';
    fill = 60;
  } else if (xp >= 150) {
    level = 'Focused';
    fill = 40;
  }

  $('xpLevel').textContent = level;
  $('xpFill').style.width = fill + '%';
  $('focusScore').textContent = Math.min(100, Math.floor(xp / 10));
}

function randomQuote() {
  $('quoteText').textContent = quotes[Math.floor(Math.random() * quotes.length)];
}

function checkKanaQuiz() {
  const answer = $('kanaAnswer').value.trim().toLowerCase();

  if (answer === currentKana.a) {
    $('kanaResult').textContent = 'Correct ✔';
    $('kanaResult').style.color = 'var(--green)';
    addXP(10);
  } else {
    $('kanaResult').textContent = 'Wrong ❌ Correct: ' + currentKana.a;
    $('kanaResult').style.color = 'var(--red)';
  }

  $('kanaAnswer').value = '';
  currentKana = kanaQuiz[Math.floor(Math.random() * kanaQuiz.length)];
  $('kanaQuestion').textContent = currentKana.q;
}

function addNote() {
  const note = $('noteInput').value.trim();

  if (!note) {
    alert('Write a note.');
    return;
  }

  const notes = JSON.parse(localStorage.getItem('mm_notes')) || [];
  notes.push(note);

  localStorage.setItem('mm_notes', JSON.stringify(notes));

  $('noteInput').value = '';
  renderNotes();
}

function renderNotes() {
  const notes = JSON.parse(localStorage.getItem('mm_notes')) || [];

  $('noteList').innerHTML = notes.length ? '' : '<p>No notes yet.</p>';

  notes.forEach((note, index) => {
    $('noteList').innerHTML += `
      <div class="list-item">
        <span>${note}</span>
        <button class="small-btn btn-red" onclick="deleteNote(${index})">Delete</button>
      </div>
    `;
  });
}

function deleteNote(index) {
  const notes = JSON.parse(localStorage.getItem('mm_notes')) || [];
  notes.splice(index, 1);

  localStorage.setItem('mm_notes', JSON.stringify(notes));
  renderNotes();
}

function init() {
  loadTheme();

  $('dateView').textContent = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  loadTasks();
  updateTimerView();
  renderReminders();
  renderProjects();
  renderSavings();
  renderTransactions();
  renderGoals();
  renderNotes();
  renderWater();
  renderXP();
  randomQuote();

  $('focusSessions').textContent = Number(localStorage.getItem('mm_focus_sessions')) || 0;
  $('kanaQuestion').textContent = currentKana.q;
  $('streakText').textContent = Number(localStorage.getItem('mm_streak')) || 0;

  $('missionInput').value = localStorage.getItem('mm_mission') || '';
  $('missionView').textContent = localStorage.getItem('mm_mission') || 'No mission set yet.';

  if ($('focusTaskView')) {
    $('focusTaskView').textContent = localStorage.getItem('mm_focus_task') || 'No focus task set.';
  }

  $('learned').value = localStorage.getItem('mm_learned') || '';
  $('wasted').value = localStorage.getItem('mm_wasted') || '';
  $('target').value = localStorage.getItem('mm_target') || '';
}

init();
