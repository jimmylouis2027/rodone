const loginView = document.getElementById('login-view');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const formError = document.getElementById('form-error');
const passwordInput = document.getElementById('password');
const passwordToggle = document.querySelector('.password-toggle');

const DEMO_EMAIL = 'admin@roodone.com';
const DEMO_PASSWORD = 'portfolio2026';

function showDashboard() {
  loginView.hidden = true;
  dashboard.hidden = false;
  document.title = 'Roodone — Studio Dashboard';
}

if (sessionStorage.getItem('roodone-admin-session') === 'active') {
  showDashboard();
}

passwordToggle.addEventListener('click', () => {
  const visible = passwordInput.type === 'text';
  passwordInput.type = visible ? 'password' : 'text';
  passwordToggle.textContent = visible ? 'Show' : 'Hide';
  passwordToggle.setAttribute('aria-label', visible ? 'Show password' : 'Hide password');
});

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(loginForm);
  const email = String(data.get('email')).trim().toLowerCase();
  const password = String(data.get('password'));

  if (email !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
    formError.textContent = 'Incorrect email or password.';
    return;
  }

  formError.textContent = '';
  sessionStorage.setItem('roodone-admin-session', 'active');
  showDashboard();
});

document.getElementById('logout-button').addEventListener('click', () => {
  sessionStorage.removeItem('roodone-admin-session');
  dashboard.hidden = true;
  loginView.hidden = false;
  document.title = 'Roodone — Studio Admin';
});

const navItems = document.querySelectorAll('.nav-item');
const views = {
  overview: document.getElementById('overview-view'),
  projects: document.getElementById('projects-view'),
  messages: document.getElementById('messages-view'),
  appointments: document.getElementById('appointments-view'),
  settings: document.getElementById('settings-view')
};

function openView(name) {
  navItems.forEach((item) => item.classList.toggle('active', item.dataset.view === name));
  Object.entries(views).forEach(([viewName, view]) => {
    view.hidden = viewName !== name;
  });
}

navItems.forEach((item) => {
  item.addEventListener('click', () => openView(item.dataset.view));
});

document.querySelectorAll('[data-go]').forEach((button) => {
  button.addEventListener('click', () => openView(button.dataset.go));
});

const dialog = document.getElementById('project-dialog');
const projectForm = document.getElementById('project-form');

function openProjectDialog() {
  dialog.showModal();
}

document.getElementById('new-project-button').addEventListener('click', openProjectDialog);
document.getElementById('add-project-inline').addEventListener('click', openProjectDialog);
document.getElementById('dialog-close').addEventListener('click', () => dialog.close());

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

const defaultProjects = [
  { title: 'Still', category: 'Portrait', image: 'portrait/portrait.jpg' },
  { title: 'Between', category: 'Travel', image: 'portrait/outdoor.jpg' },
  { title: 'Nouvelle', category: 'Fashion', image: 'portrait/graduation.jpg' },
  { title: 'Mute', category: 'Portrait', image: 'portrait/studio.jpg' },
  { title: 'Coastline', category: 'Travel', image: 'portrait/portrait.jpg' }
];

function getProjects() {
  try {
    return JSON.parse(localStorage.getItem('roodone-admin-projects')) || defaultProjects;
  } catch {
    return defaultProjects;
  }
}

function saveProjects(projects) {
  localStorage.setItem('roodone-admin-projects', JSON.stringify(projects));
}

function renderProjects() {
  const projects = getProjects();
  const managerGrid = document.getElementById('manager-grid');
  managerGrid.innerHTML = projects.map((project, index) => `
    <article class="manager-card">
      <img src="${project.image}" alt="Preview of ${project.title}">
      <div>
        <p><strong>${project.title}</strong><small>${project.category}</small></p>
        <button type="button" class="delete-project" data-index="${index}" aria-label="Delete ${project.title}">×</button>
      </div>
    </article>
  `).join('');

  document.getElementById('project-count').textContent = projects.length;
  document.getElementById('published-count').textContent = projects.length;

  document.querySelectorAll('.delete-project').forEach((button) => {
    button.addEventListener('click', () => {
      const updated = getProjects();
      updated.splice(Number(button.dataset.index), 1);
      saveProjects(updated);
      renderProjects();
    });
  });
}

renderProjects();

projectForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(projectForm);
  const projects = getProjects();
  projects.unshift({
    title: String(data.get('title')).trim(),
    category: String(data.get('category')),
    image: String(data.get('image')).trim()
  });
  saveProjects(projects);
  renderProjects();
  projectForm.reset();
  dialog.close();
  openView('projects');
});

document.getElementById('settings-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('.save-button');
  const original = button.textContent;
  button.textContent = 'Saved ✓';
  setTimeout(() => { button.textContent = original; }, 1600);
});

let appointmentFilter = 'All';

function getAppointments() {
  try {
    return JSON.parse(localStorage.getItem('roodone-appointments')) || [];
  } catch {
    return [];
  }
}

function saveAppointments(appointments) {
  localStorage.setItem('roodone-appointments', JSON.stringify(appointments));
}

function formatAppointmentDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: date.toLocaleDateString('en-US', { month: 'short' })
  };
}

function renderAppointments() {
  const appointments = getAppointments();
  const list = document.getElementById('appointment-list');
  const visible = appointmentFilter === 'All'
    ? appointments
    : appointments.filter((appointment) => appointment.status === appointmentFilter);

  document.getElementById('appointment-count').textContent = appointments.filter((appointment) => appointment.status === 'Pending').length;

  if (!visible.length) {
    list.innerHTML = '<div class="appointment-empty">No appointments match this view.</div>';
    return;
  }

  list.innerHTML = visible.map((appointment) => {
    const date = formatAppointmentDate(appointment.date);
    const statusClass = appointment.status.toLowerCase();
    return `
      <article class="appointment-card">
        <div class="appointment-date"><strong>${date.day}</strong><small>${date.month}</small></div>
        <div class="appointment-info">
          <strong>${appointment.name}</strong>
          <small>${appointment.service}</small>
        </div>
        <div class="appointment-meta">
          <span>${appointment.time}</span>
          <span>${appointment.email}</span>
          <em class="appointment-status ${statusClass}">${appointment.status}</em>
        </div>
        <div class="appointment-actions">
          ${appointment.status !== 'Confirmed' ? `<button type="button" class="confirm" data-appointment="${appointment.id}" data-status="Confirmed">Confirm</button>` : ''}
          ${appointment.status !== 'Declined' ? `<button type="button" data-appointment="${appointment.id}" data-status="Declined">Decline</button>` : ''}
        </div>
      </article>
    `;
  }).join('');

  list.querySelectorAll('[data-appointment]').forEach((button) => {
    button.addEventListener('click', () => {
      const appointments = getAppointments();
      const appointment = appointments.find((item) => item.id === button.dataset.appointment);
      if (!appointment) return;
      appointment.status = button.dataset.status;
      saveAppointments(appointments);
      renderAppointments();
    });
  });
}

renderAppointments();

document.querySelectorAll('.appointment-filter').forEach((filter) => {
  filter.addEventListener('click', () => {
    appointmentFilter = filter.dataset.status;
    document.querySelectorAll('.appointment-filter').forEach((item) => item.classList.toggle('active', item === filter));
    renderAppointments();
  });
});
