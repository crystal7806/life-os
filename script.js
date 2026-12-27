const KEY = 'shruti-life-os-2027-v1';

const defaultHabits = [
  '2+ hours focused study / coding',
  'Read newspaper / UPSC current affairs',
  'Revise class notes / PYQs',
  'Drink 2.5L water & eat clean',
  '30 mins movement / walk',
  'No screens 30 mins before sleep'
];

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const defaults = {
  tasks: [],
  events: [],
  habits: {},
  wellness: {},
  money: [],
  reviews: {},
  skills: [
    ['C++ foundations', 'Review core syntax, functions, arrays and pointers', 'Done'],
    ['OOP in C++', 'Classes, inheritance, polymorphism, abstraction, files and templates', 'Done'],
    ['DSA in C++', 'Complexity, linked lists, stacks, queues, trees, graphs, sorting and hashing', 'In progress'],
    ['SQL & DBMS', 'SQL queries, joins, constraints, normalization and transactions', 'Not started'],
    ['Web foundations', 'HTML, CSS, JavaScript, responsive design and Git/GitHub', 'In progress'],
    ['MERN stack', 'MongoDB, Express, React, Node.js and REST APIs', 'Not started'],
    ['Python', 'Syntax, data structures, files, modules and small projects', 'Not started'],
    ['UPSC foundation', 'NCERT basics, newspaper reading, notes and answer-writing foundation', 'Not started'],
    ['Portfolio projects', 'Build, document and deploy practical projects including Chilly Chills Express', 'Not started']
  ],
  academic: {
    semester: 'B.Tech CSE · Semester 2',
    goal: 'Complete syllabus, revise and practise PYQs'
  }
};

let db = load();
let month = 0;
let selectedDate = '2027-01-01';

const $ = id => document.getElementById(id);

function load() {
  try {
    return { ...structuredClone(defaults), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch (e) {
    return structuredClone(defaults);
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(db));
  renderAll();
}

function niceDate(s) {
  if (!s) return '';
  return new Date(s + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// Navigation
function showView(v) {
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('active', x.id === v));
  document.querySelectorAll('.nav button').forEach(x => x.classList.toggle('active', x.dataset.view === v));
  $('pageTitle').textContent = ({
    dashboard: 'Good day, Shruti.',
    calendar: 'Your year, one day at a time.',
    tasks: 'Make progress visible.',
    academics: 'RGPV academic tracker.',
    skills: 'Build skills with intention.',
    habits: 'Take care of your basics.',
    budget: 'Be intentional with money.',
    reviews: 'Pause, reflect, adjust.'
  })[v];

  if (v === 'calendar') renderCalendar();
  if (v === 'tasks') renderTasks();
  if (v === 'academics') renderExams();
  if (v === 'skills') renderSkills();
  if (v === 'habits') renderHabits();
  if (v === 'budget') renderMoney();
  if (v === 'reviews') loadReview();
}

$('nav').addEventListener('click', e => {
  let b = e.target.closest('button[data-view]');
  if (b) showView(b.dataset.view);
});

// Tasks Logic
function addTask(title, cat, date, priority) {
  if (!title.trim()) return;
  db.tasks.push({
    id: String(Date.now() + Math.random()),
    title: title.trim(),
    cat,
    date,
    priority,
    done: false
  });
  save();
}

$('saveTask').onclick = () => {
  addTask($('taskTitle').value, $('taskCategory').value, $('taskDate').value, $('taskPriority').value);
  $('taskTitle').value = '';
};

$('quickAdd').onclick = () => {
  showView('tasks');
  $('taskTitle').focus();
};

$('taskFilter').onchange = renderTasks;

function toggleTask(id) {
  let t = db.tasks.find(x => x.id === id);
  if (t) {
    t.done = !t.done;
    save();
  }
}

function deleteTask(id) {
  db.tasks = db.tasks.filter(x => x.id !== id);
  save();
}

function renderTasks() {
  let f = $('taskFilter').value;
  let arr = db.tasks.filter(t => f === 'All' || (f === 'Completed' ? t.done : !t.done));
  $('taskList').innerHTML = arr.length
    ? arr.sort((a, b) => (a.date || '').localeCompare(b.date || '')).map(t => `
        <div class="item ${t.done ? 'done' : ''}">
          <div class="item-left">
            <input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleTask('${t.id}')">
            <div>
              <div class="tasktext"><b>${esc(t.title)}</b> <span class="tag">${esc(t.cat)}</span></div>
              <div class="meta">${esc(t.date ? niceDate(t.date) : 'No due date')} · ${esc(t.priority)} priority</div>
            </div>
          </div>
          <button class="btn danger" onclick="deleteTask('${t.id}')">Delete</button>
        </div>
      `).join('')
    : '<div class="muted" style="font-size:13px">No tasks in this view yet.</div>';

  let doneCount = db.tasks.filter(t => t.done).length;
  let pct = db.tasks.length ? Math.round((doneCount / db.tasks.length) * 100) : 0;
  $('taskPercent').textContent = pct + '%';
  $('taskProgress').style.width = pct + '%';
}

// Calendar & Events Logic
$('prevMonth').onclick = () => { month = (month + 11) % 12; renderCalendar(); };
$('nextMonth').onclick = () => { month = (month + 1) % 12; renderCalendar(); };

$('saveEvent').onclick = () => {
  let title = $('eventTitle').value.trim();
  let type = $('eventType').value;
  let date = $('eventDate').value || selectedDate;
  if (!title || !date) return;
  db.events.push({ id: String(Date.now() + Math.random()), title, type, date });
  $('eventTitle').value = '';
  selectedDate = date;
  save();
};

function deleteEvent(id) {
  db.events = db.events.filter(x => x.id !== id);
  save();
}

function selectDay(dateStr) {
  selectedDate = dateStr;
  $('eventDate').value = dateStr;
  renderCalendar();
}

function renderCalendar() {
  $('monthTitle').textContent = `${months[month]} 2027`;
  const dows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let html = dows.map(d => `<div class="dow">${d}</div>`).join('');

  let firstDay = new Date(2027, month, 1).getDay();
  let daysInMonth = new Date(2027, month + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) {
    html += `<div class="day blank"></div>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    let iso = `2027-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    let dayEvents = db.events.filter(e => e.date === iso);
    let dayTasks = db.tasks.filter(t => t.date === iso);
    let isSel = iso === selectedDate ? 'selected' : '';
    let dots = [...dayEvents, ...dayTasks].map(() => `<span class="dot"></span>`).join('');
    let hint = dayEvents[0]?.title || dayTasks[0]?.title || '';

    html += `
      <button class="day ${isSel}" onclick="selectDay('${iso}')">
        <span class="num">${d}</span>
        <div class="dots">${dots}</div>
        ${hint ? `<div class="hint">${esc(hint)}</div>` : ''}
      </button>
    `;
  }
  $('calendarGrid').innerHTML = html;

  // Selected Day Details
  $('selectedDateTitle').textContent = niceDate(selectedDate);
  let evs = db.events.filter(e => e.date === selectedDate);
  let tks = db.tasks.filter(t => t.date === selectedDate);
  let itemsHtml = '';

  evs.forEach(e => {
    itemsHtml += `
      <div class="item">
        <div><b>${esc(e.title)}</b> <span class="tag">${esc(e.type)}</span></div>
        <button class="btn danger" onclick="deleteEvent('${e.id}')">×</button>
      </div>`;
  });
  tks.forEach(t => {
    itemsHtml += `
      <div class="item ${t.done ? 'done' : ''}">
        <div class="tasktext"><b>${esc(t.title)}</b> <span class="tag">Task</span></div>
      </div>`;
  });

  $('selectedDayItems').innerHTML = itemsHtml || '<div class="muted" style="font-size:13px">No plans recorded for this date.</div>';
}

// RGPV Academics Logic
$('saveAcademic').onclick = () => {
  db.academic.semester = $('semester').value;
  db.academic.goal = $('academicGoal').value;
  save();
  alert('Academic plan saved!');
};

$('saveExam').onclick = () => {
  let title = $('examTitle').value.trim();
  let date = $('examDate').value;
  let type = $('examType').value;
  if (!title || !date) return;
  db.events.push({ id: String(Date.now() + Math.random()), title, type, date, isAcademic: true });
  $('examTitle').value = '';
  save();
};

function renderExams() {
  $('semester').value = db.academic.semester;
  $('academicGoal').value = db.academic.goal;
  let exams = db.events.filter(e => e.isAcademic || e.type === 'RGPV Exam' || e.type === 'Deadline');
  $('examList').innerHTML = exams.length
    ? exams.sort((a, b) => a.date.localeCompare(b.date)).map(e => `
        <div class="item">
          <div>
            <b>${esc(e.title)}</b> <span class="tag">${esc(e.type)}</span>
            <div class="meta">${niceDate(e.date)}</div>
          </div>
          <button class="btn danger" onclick="deleteEvent('${e.id}')">Delete</button>
        </div>
      `).join('')
    : '<div class="muted" style="font-size:13px">No exams or academic deadlines added yet.</div>';
}

// Skills Roadmap Logic
function updateSkillStatus(index, status) {
  db.skills[index][2] = status;
  save();
}

function renderSkills() {
  $('skillList').innerHTML = db.skills.map((s, i) => `
    <div class="item">
      <div style="flex:1">
        <b>${esc(s[0])}</b>
        <div class="meta">${esc(s[1])}</div>
      </div>
      <select onchange="updateSkillStatus(${i}, this.value)" style="padding:6px;border-radius:8px;border:1px solid var(--line)">
        <option ${s[2] === 'Not started' ? 'selected' : ''}>Not started</option>
        <option ${s[2] === 'In progress' ? 'selected' : ''}>In progress</option>
        <option ${s[2] === 'Done' ? 'selected' : ''}>Done</option>
      </select>
    </div>
  `).join('');
}

// Habits & Wellness Logic
$('habitDate').onchange = renderHabits;

function toggleHabit(date, idx) {
if (!db.habits[date]) db.habits[date] = [];
let pos = db.habits[date].indexOf(idx);
if (pos > -1) db.habits[date].splice(pos, 1);
else db.habits[date].push(idx);
save();
}
$('saveWellness').onclick = () => {
let d = $('habitDate').value || '2027-01-01';
db.wellness[d] = {
sleep: $('sleepHours').value,
mood: $('mood').value,
note: $('wellnessNote').value
};
save();
alert('Wellness check-in saved!');
};
function renderHabits() {
let d = $('habitDate').value || '2027-01-01';
let doneList = db.habits[d] || [];
$('habitChecks').innerHTML = defaultHabits.map((h, i) => <div class="item"> <div class="item-left"> <input type="checkbox" ${doneList.includes(i) ? 'checked' : ''} onchange="toggleHabit('${d}', ${i})"> <span>${esc(h)}</span> </div> </div>).join('');
let w = db.wellness[d] || {};
$('sleepHours').value = w.sleep || '';
$('mood').value = w.mood || '';
$('wellnessNote').value = w.note || '';
}
// Budget Logic
$('saveMoney').onclick = () => {
let desc = $('moneyDesc').value.trim();
let amount = parseFloat($('moneyAmount').value);
let type = $('moneyType').value;
let date = $('moneyDate').value || '2027-01-01';
if (!desc || isNaN(amount) || amount <= 0) return;
db.money.push({ id: String(Date.now() + Math.random()), desc, amount, type, date });
$('moneyDesc').value = '';
$('moneyAmount').value = '';
save();
};
function deleteMoney(id) {
db.money = db.money.filter(x => x.id !== id);
save();
}
function renderMoney() {
let inc = 0, exp = 0;
db.money.forEach(m => {
if (m.type === 'Income') inc += m.amount;
else exp += m.amount;
});
$('incomeTotal').textContent = ₹${inc.toLocaleString('en-IN')};
$('expenseTotal').textContent = ₹${exp.toLocaleString('en-IN')};
$('balanceTotal').textContent = ₹${(inc - exp).toLocaleString('en-IN')};
$('moneyList').innerHTML = db.money.length
? [...db.money].reverse().map(m => <div class="item"> <div> <b>${esc(m.desc)}</b> <span class="tag" style="background:${m.type === 'Income' ? 'var(--mint)' : 'var(--peach)'}">${m.type}</span> <div class="meta">${niceDate(m.date)}</div> </div> <div style="display:flex;align-items:center;gap:10px"> <b>${m.type === 'Income' ? '+' : '-'}₹${m.amount}</b> <button class="btn danger" onclick="deleteMoney('${m.id}')">×</button> </div> </div>).join('')
: 'No transactions logged yet.';
}
// Monthly Reviews Logic
function initReviews() {
$('reviewMonth').innerHTML = months.map((m, i) => <option value="${i}">${m} 2027</option>).join('');
$('reviewMonth').onchange = loadReview;
}
function loadReview() {
let m = $('reviewMonth').value;
let r = db.reviews[m] || {};
$('reviewRating').value = r.rating || '';
$('reviewWins').value = r.wins || '';
$('reviewImprove').value = r.improve || '';
$('reviewNext').value = r.next || '';
$('reviewSaved').textContent = r.updated ? Last saved: ${r.updated} : '';
}
$('saveReview').onclick = () => {
let m = $('reviewMonth').value;
db.reviews[m] = {
rating: $('reviewRating').value,
wins: $('reviewWins').value,
improve: $('reviewImprove').value,
next: $('reviewNext').value,
updated: new Date().toLocaleString('en-IN')
};
save();
loadReview();
};
// Export Backup
$('exportBtn').onclick = () => {
let blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
let a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = 'shruti-2027-life-os-backup.json';
a.click();
};
// Dashboard & Global Render
function renderAll() {
let now = new Date();
$('todayLabel').textContent = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
$('todayDateTag').textContent = '2027 Edition';
let doneTasks = db.tasks.filter(t => t.done).length;
$('taskStat').textContent = ${doneTasks}/${db.tasks.length};
let totalHabits = Object.values(db.habits).reduce((acc, arr) => acc + arr.length, 0);
$('habitStat').textContent = totalHabits;
// Days into 2027 calculation
let start2027 = new Date('2027-01-01T00:00:00');
let diffDays = Math.floor((now - start2027) / (1000 * 60 * 60 * 24)) + 1;
let dayNum = Math.min(Math.max(diffDays, 1), 365);
$('dayStat').textContent = dayNum;
$('yearStat').textContent = Math.round((dayNum / 365) * 100) + '%';
// Dashboard Pending Tasks
let pending = db.tasks.filter(t => !t.done).slice(0, 4);
$('todayTasks').innerHTML = pending.length
? pending.map(t => <div class="item"> <div class="item-left"> <input type="checkbox" onchange="toggleTask('${t.id}')"> <div><b>${esc(t.title)}</b> <span class="tag">${esc(t.cat)}</span></div> </div> </div>).join('')
: 'All caught up! Add a task to focus on.';
// Goals / Skills Summary
$('goalSummary').innerHTML = db.skills.slice(0, 4).map(s => <div class="item"> <b>${esc(s[0])}</b> <span class="tag">${esc(s[2])}</span> </div>).join('');
renderTasks();
renderCalendar();
renderExams();
renderSkills();
renderHabits();
renderMoney();
}
// Initialize App
$('habitDate').value = '2027-01-01';
$('eventDate').value = '2027-01-01';
$('moneyDate').value = '2027-01-01';
initReviews();
renderAll();