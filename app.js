const icons = {
  steps: '<svg viewBox="0 0 24 24"><path d="M8 4c1.5 0 2 1.5 2 3v3H7V7c0-1.5.3-3 1-3z"/><path d="M16 14c1.5 0 2 1.5 2 3v3h-3v-3c0-1.5.3-3 1-3z"/><path d="M10 10c2.5 0 4 1.5 4 4s-1.5 4-4 4-4-1.5-4-4 1.5-4 4-4z"/></svg>',
  sleep: '<svg viewBox="0 0 24 24"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"/><path d="M7 12h3l1.5-3 2.5 6 1.5-3H18"/></svg>',
  water: '<svg viewBox="0 0 24 24"><path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13z"/><path d="M9 16c.5 1.5 1.5 2 3 2"/></svg>'
};

const defaultState = {
  metrics: [
    { id: 'steps', title: 'Bước chân', value: '8,642', unit: 'bước', change: '↑ 12% hôm nay' },
    { id: 'sleep', title: 'Giấc ngủ', value: '7g 24p', unit: '', change: 'Mục tiêu: 8 giờ' },
    { id: 'heart', title: 'Nhịp tim', value: '72', unit: 'bpm', change: 'Trong mức bình thường' },
    { id: 'water', title: 'Nước uống', value: '1.8', unit: 'lít', change: 'Còn 700 ml để đạt mục tiêu' }
  ],
  goals: [
    { id: 'steps', name: 'Bước chân', current: 8642, target: 10000, unit: 'bước', icon: 'steps' },
    { id: 'water', name: 'Nước uống', current: 1.8, target: 2.5, unit: 'lít', icon: 'water' },
    { id: 'sleep', name: 'Giấc ngủ', current: 7.4, target: 8, unit: 'giờ', icon: 'sleep' }
  ],
  schedule: [
    { time: '07:30', title: 'Uống vitamin', subtitle: 'Sau bữa sáng', color: '' },
    { time: '12:30', title: 'Bài tập nhẹ', subtitle: 'Đi bộ 20 phút', color: 'orange' },
    { time: '22:00', title: 'Chuẩn bị ngủ', subtitle: 'Tắt thiết bị điện tử', color: 'blue' }
  ]
};

let state = loadState();

function loadState() {
  try {
    return JSON.parse(localStorage.getItem('vita-health-state')) || structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem('vita-health-state', JSON.stringify(state));
}

function renderMetrics() {
  document.getElementById('metricsGrid').innerHTML = state.metrics.map(metric => `
    <article class="metric-card">
      <div class="metric-icon">${icons[metric.id]}</div>
      <div class="metric-copy">
        <span class="metric-title">${metric.title}</span>
        <div class="metric-value"><strong>${metric.value}</strong><span>${metric.unit}</span></div>
        <span class="metric-change">${metric.change}</span>
      </div>
    </article>
  `).join('');
}

function renderGoals() {
  document.getElementById('goalsList').innerHTML = state.goals.map(goal => {
    const percent = Math.min(100, Math.round(goal.current / goal.target * 100));
    return `
      <div class="goal">
        <div class="goal-icon">${icons[goal.icon]}</div>
        <div class="goal-main">
          <div class="goal-meta"><span>${goal.name}</span><span>${formatGoal(goal.current, goal.unit)} / ${formatGoal(goal.target, goal.unit)}</span></div>
          <div class="progress"><div class="progress-bar" style="width:${percent}%"></div></div>
        </div>
        <span class="goal-percent">${percent}%</span>
      </div>
    `;
  }).join('');
}

function formatGoal(value, unit) {
  if (unit === 'bước') return Number(value).toLocaleString('vi-VN');
  return `${Number(value).toLocaleString('vi-VN')} ${unit}`;
}

function renderSchedule() {
  const list = document.getElementById('scheduleList');
  if (!state.schedule.length) {
    list.innerHTML = '<p class="empty-schedule">Chưa có lịch trình hôm nay.</p>';
    return;
  }
  list.innerHTML = state.schedule.map(item => `
    <div class="schedule-item">
      <span class="schedule-time">${item.time}</span>
      <div class="schedule-info"><strong>${item.title}</strong><span>${item.subtitle}</span></div>
      <span class="schedule-dot ${item.color}"></span>
    </div>
  `).join('');
}

function renderChart() {
  const values = [61, 78, 52, 88, 70, 92, 66];
  document.getElementById('activityChart').innerHTML = values.map((value, index) =>
    `<div class="bar-group"><div class="bar ${index === 5 ? 'active' : ''}" style="height:${value}%"></div></div>`
  ).join('');
}

function setDate() {
  const formatter = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' });
  document.getElementById('dateLabel').textContent = formatter.format(new Date()).toUpperCase().replace('THứ', 'THỨ');
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2200);
}

const modal = document.getElementById('recordModal');
document.getElementById('addRecordButton').addEventListener('click', () => {
  modal.classList.add('open');
  modal.querySelector('input').focus();
});

modal.querySelectorAll('[data-close-modal]').forEach(button =>
  button.addEventListener('click', () => modal.classList.remove('open'))
);
modal.addEventListener('click', event => {
  if (event.target === modal) modal.classList.remove('open');
});

document.getElementById('recordType').addEventListener('change', event => {
  const placeholders = { steps: 'Ví dụ: 8500', sleep: 'Ví dụ: 7.5', heart: 'Ví dụ: 72', water: 'Ví dụ: 1.8' };
  event.currentTarget.form.elements.value.placeholder = placeholders[event.target.value];
});

document.getElementById('recordForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const type = form.get('type');
  const value = Number(form.get('value'));
  if (!Number.isFinite(value) || value < 0) return;

  const metric = state.metrics.find(item => item.id === type);
  const goal = state.goals.find(item => item.id === type);
  if (type === 'sleep') {
    const h = Math.floor(value);
    const m = Math.round((value - h) * 60);
    metric.value = `${h}g ${m}p`;
    if (goal) goal.current = value;
  } else if (type === 'steps') {
    metric.value = value.toLocaleString('vi-VN');
    if (goal) goal.current = value;
  } else if (type === 'heart') {
    metric.value = String(value);
  } else if (type === 'water') {
    metric.value = value.toLocaleString('vi-VN');
    if (goal) goal.current = value;
  }
  saveState();
  renderMetrics();
  renderGoals();
  modal.classList.remove('open');
  event.currentTarget.reset();
  showToast('Đã lưu dữ liệu sức khỏe');
});

document.getElementById('editGoalsButton').addEventListener('click', () => {
  const goal = state.goals[0];
  const next = window.prompt('Mục tiêu bước chân mỗi ngày:', goal.target);
  if (next !== null && Number(next) > 0) {
    goal.target = Number(next);
    saveState();
    renderGoals();
    showToast('Đã cập nhật mục tiêu');
  }
});

document.getElementById('addScheduleButton').addEventListener('click', () => {
  const title = window.prompt('Tên lịch trình:');
  if (!title) return;
  const time = window.prompt('Thời gian (HH:MM):', '18:00');
  if (!time) return;
  state.schedule.push({ time, title, subtitle: 'Đã thêm mới', color: '' });
  saveState();
  renderSchedule();
  showToast('Đã thêm lịch trình');
});

document.querySelectorAll('.nav-item[data-section]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.nav-item[data-section]').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const names = { overview: 'Xin chào, Minh 👋', activity: 'Hoạt động', nutrition: 'Dinh dưỡng', sleep: 'Giấc ngủ' };
    document.getElementById('pageTitle').textContent = names[button.dataset.section];
    document.getElementById('sidebar').classList.remove('open');
  });
});

document.getElementById('menuButton').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

document.getElementById('periodButton').addEventListener('click', event => {
  event.currentTarget.innerHTML = event.currentTarget.textContent.includes('7') ? '30 ngày <span>⌄</span>' : '7 ngày <span>⌄</span>';
});

document.getElementById('settingsButton').addEventListener('click', () => showToast('Cài đặt sẽ sớm có mặt'));

setDate();
renderMetrics();
renderGoals();
renderSchedule();
renderChart();
