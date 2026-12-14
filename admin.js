const loginView = document.getElementById('login-view');
const dashboard = document.getElementById('dashboard');
const loginForm = document.getElementById('login-form');
const formError = document.getElementById('form-error');
const passwordInput = document.getElementById('password');
const passwordToggle = document.querySelector('.password-toggle');
const demoNote = document.getElementById('demo-note');

const DEMO_EMAIL = 'admin@roodone.com';
const DEFAULT_ADMIN_PASSWORD = 'portfolio2026';
const ADMIN_PASSWORD_KEY = 'roodone-admin-password';

function getAdminPassword() {
  return localStorage.getItem(ADMIN_PASSWORD_KEY) || DEFAULT_ADMIN_PASSWORD;
}

function updateDemoNote() {
  if (localStorage.getItem(ADMIN_PASSWORD_KEY)) {
    demoNote.textContent = 'Use your updated studio password to sign in.';
  }
}

updateDemoNote();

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

  if (email !== DEMO_EMAIL || password !== getAdminPassword()) {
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
  categories: document.getElementById('categories-view'),
  services: document.getElementById('services-view'),
  messages: document.getElementById('messages-view'),
  appointments: document.getElementById('appointments-view'),
  contacts: document.getElementById('contacts-view'),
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

const CONTACTS_KEY = 'roodone-admin-contacts';
const DEFAULT_CONTACTS = {
  email: 'hello@roodone.com',
  instagram: '',
  facebook: '',
  pinterest: ''
};
const contactsForm = document.getElementById('contacts-form');
const contactsFeedback = document.getElementById('contacts-feedback');

function getContactSettings() {
  const savedContacts = localStorage.getItem(CONTACTS_KEY);
  if (savedContacts === null) return { ...DEFAULT_CONTACTS };

  try {
    const contacts = JSON.parse(savedContacts);
    return Object.fromEntries(Object.keys(DEFAULT_CONTACTS).map((key) => [
      key,
      contacts && typeof contacts[key] === 'string' ? contacts[key].trim() : ''
    ]));
  } catch {
    return { ...DEFAULT_CONTACTS };
  }
}

function contactFormValues() {
  return Object.fromEntries(Object.keys(DEFAULT_CONTACTS).map((key) => [
    key,
    contactsForm.elements.namedItem(key).value.trim()
  ]));
}

function persistContactSettings(contacts) {
  try {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
    contactsFeedback.textContent = 'Contacts saved and published.';
    return true;
  } catch {
    contactsFeedback.textContent = 'Could not save contacts in this browser.';
    return false;
  }
}

Object.entries(getContactSettings()).forEach(([key, value]) => {
  contactsForm.elements.namedItem(key).value = value;
});

contactsForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const contacts = contactFormValues();

  if (contacts.email && !contactsForm.elements.namedItem('email').checkValidity()) {
    contactsFeedback.textContent = 'Enter a valid email address.';
    contactsForm.elements.namedItem('email').focus();
    return;
  }

  for (const key of ['instagram', 'facebook', 'pinterest']) {
    if (!contacts[key]) continue;
    try {
      const url = new URL(contacts[key]);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Unsupported URL protocol.');
    } catch {
      contactsFeedback.textContent = `Enter a valid http or https URL for ${key}.`;
      contactsForm.elements.namedItem(key).focus();
      return;
    }
  }

  persistContactSettings(contacts);
});

contactsForm.querySelectorAll('[data-clear-contact]').forEach((button) => {
  button.addEventListener('click', () => {
    const key = button.dataset.clearContact;
    const contacts = getContactSettings();
    contacts[key] = '';
    contactsForm.elements.namedItem(key).value = '';
    persistContactSettings(contacts);
  });
});

const dialog = document.getElementById('project-dialog');
const projectForm = document.getElementById('project-form');
const categoryForm = document.getElementById('category-form');
const categoryList = document.getElementById('category-list');
const categoryFeedback = document.getElementById('category-feedback');
const serviceForm = document.getElementById('service-form');
const serviceList = document.getElementById('service-list');
const serviceFeedback = document.getElementById('service-feedback');
const servicePriceInput = document.getElementById('service-price');
const serviceQuoteInput = document.getElementById('service-custom-quote');
const serviceDescriptionInput = document.getElementById('service-description');
const DEFAULT_CATEGORIES = ['Portrait', 'Fashion', 'Travel', 'Editorial'];
const DEFAULT_SERVICES = [
  {
    name: 'Editorial shoot',
    title: 'Editorial',
    description: 'Stories and visual narratives for magazines, publishers and independent journals.',
    price: 1200
  },
  {
    name: 'Portrait session',
    title: 'Portrait',
    description: 'Personal, artistic portraits for artists, makers and private clients.',
    price: 600
  },
  {
    name: 'Commercial campaign',
    title: 'Commercial',
    description: 'Campaign and brand imagery with a natural, considered visual point of view.',
    price: null
  }
];

function getCategories() {
  const savedCategories = localStorage.getItem('roodone-admin-categories');
  if (savedCategories === null) return [...DEFAULT_CATEGORIES];

  try {
    const categories = JSON.parse(savedCategories);
    return Array.isArray(categories)
      ? categories.filter((category) => typeof category === 'string' && category.trim()).map((category) => category.trim())
      : [...DEFAULT_CATEGORIES];
  } catch {
    return [...DEFAULT_CATEGORIES];
  }
}

function saveCategories(categories) {
  localStorage.setItem('roodone-admin-categories', JSON.stringify(categories));
}

function renderCategories() {
  const categories = getCategories();
  document.getElementById('category-count').textContent = categories.length;
  categoryList.innerHTML = categories.length
    ? categories.map((category) => `
      <li>
        <span>${escapeHTML(category)}</span>
        <button class="delete-category" type="button" data-category="${escapeHTML(category)}">Delete</button>
      </li>
    `).join('')
    : '<li class="category-empty">No categories yet. Add one above.</li>';
}

function renderProjectCategoryOptions() {
  const select = document.getElementById('project-category');
  const selectedCategory = select.value;
  const categories = getCategories();
  select.innerHTML = categories.length
    ? categories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join('')
    : '<option value="">Add a category first</option>';
  select.disabled = categories.length === 0;
  projectForm.querySelector('[type="submit"]').disabled = categories.length === 0;
  if (categories.includes(selectedCategory)) select.value = selectedCategory;
}

function getServices() {
  const savedServices = localStorage.getItem('roodone-admin-services');
  if (savedServices === null) return [...DEFAULT_SERVICES];

  try {
    const services = JSON.parse(savedServices);
    return Array.isArray(services)
      ? services.filter((service) => service
        && typeof service.name === 'string'
        && service.name.trim()
        && (service.price === null || (Number.isFinite(service.price) && service.price >= 0)))
        .map((service) => {
          const name = service.name.trim();
          const defaultService = DEFAULT_SERVICES.find((item) => item.name === name);
          return {
            name,
            title: typeof service.title === 'string' && service.title.trim()
              ? service.title.trim()
              : defaultService?.title || name,
            description: typeof service.description === 'string' && service.description.trim()
              ? service.description.trim()
              : defaultService?.description || '',
            price: service.price
          };
        })
      : [...DEFAULT_SERVICES];
  } catch {
    return [...DEFAULT_SERVICES];
  }
}

function saveServices(services) {
  localStorage.setItem('roodone-admin-services', JSON.stringify(services));
}

function formatServicePrice(price) {
  return price === null ? 'Custom quote' : `$${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

function renderServices() {
  const services = getServices();
  document.getElementById('service-count').textContent = services.length;
  serviceList.innerHTML = services.length
    ? services.map((service) => `
      <li>
        <div>
          <strong>${escapeHTML(service.title || service.name)}</strong>
          <small>${escapeHTML(service.name)} · ${formatServicePrice(service.price)}</small>
          ${service.description ? `<p>${escapeHTML(service.description)}</p>` : ''}
        </div>
        <button class="delete-service" type="button" data-service="${escapeHTML(service.name)}">Delete</button>
      </li>
    `).join('')
    : '<li class="service-empty">No services yet. Add one above.</li>';
}

serviceQuoteInput.addEventListener('change', () => {
  servicePriceInput.disabled = serviceQuoteInput.checked;
  servicePriceInput.required = !serviceQuoteInput.checked;
});

serviceForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const nameInput = serviceForm.elements.name;
  const name = nameInput.value.trim();
  const description = serviceDescriptionInput.value.trim();
  const price = serviceQuoteInput.checked ? null : servicePriceInput.valueAsNumber;

  if (!name) {
    serviceFeedback.textContent = 'Enter a service name.';
    nameInput.focus();
    return;
  }

  if (price !== null && (!Number.isFinite(price) || price < 0)) {
    serviceFeedback.textContent = 'Enter a valid price or choose Custom quote.';
    servicePriceInput.focus();
    return;
  }

  const services = getServices();
  if (services.some((service) => service.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    serviceFeedback.textContent = 'This service already exists.';
    nameInput.focus();
    return;
  }

  services.push({
    name,
    title: name,
    description,
    price
  });
  saveServices(services);
  renderServices();
  serviceForm.reset();
  servicePriceInput.disabled = false;
  servicePriceInput.required = true;
  serviceFeedback.textContent = 'Service added.';
});

serviceList.addEventListener('click', (event) => {
  const button = event.target.closest('.delete-service');
  if (!button) return;

  const services = getServices().filter((service) => service.name !== button.dataset.service);
  saveServices(services);
  renderServices();
  serviceFeedback.textContent = 'Service removed. Existing appointments keep their saved service.';
});

categoryForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const input = categoryForm.elements.category;
  const category = input.value.trim();

  if (!category) {
    categoryFeedback.textContent = 'Enter a category name.';
    input.focus();
    return;
  }

  const categories = getCategories();
  if (categories.some((existing) => existing.toLocaleLowerCase() === category.toLocaleLowerCase())) {
    categoryFeedback.textContent = 'This category already exists.';
    input.focus();
    return;
  }

  categories.push(category);
  saveCategories(categories);
  renderCategories();
  renderProjectCategoryOptions();
  categoryForm.reset();
  categoryFeedback.textContent = 'Category added.';
});

categoryList.addEventListener('click', (event) => {
  const button = event.target.closest('.delete-category');
  if (!button) return;

  const categories = getCategories().filter((category) => category !== button.dataset.category);
  saveCategories(categories);
  renderCategories();
  renderProjectCategoryOptions();
  categoryFeedback.textContent = 'Category removed. Existing projects keep their saved labels.';
});

renderCategories();
renderProjectCategoryOptions();
renderServices();

function openProjectDialog() {
  renderProjectCategoryOptions();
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
  const savedProjects = localStorage.getItem('roodone-admin-projects');
  if (savedProjects === null) return defaultProjects.map((project) => ({ ...project }));

  try {
    const projects = JSON.parse(savedProjects);
    return Array.isArray(projects)
      ? projects
      : defaultProjects.map((project) => ({ ...project }));
  } catch {
    return defaultProjects.map((project) => ({ ...project }));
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
  const feedback = document.getElementById('project-feedback');
  const photo = data.get('photo');
  const url = String(data.get('image') || '').trim();

  if (!(photo instanceof File) || photo.size === 0) {
    if (!url) {
      feedback.textContent = 'Choose a photo or enter an image URL.';
      return;
    }
    publishProject(url);
    return;
  }

  if (photo.size > 4 * 1024 * 1024) {
    feedback.textContent = 'Choose an image smaller than 4 MB.';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => publishProject(String(reader.result));
  reader.onerror = () => {
    feedback.textContent = 'Could not read the selected photo.';
  };
  reader.readAsDataURL(photo);

  function publishProject(image) {
    const projects = getProjects();
    projects.unshift({
      title: String(data.get('title')).trim(),
      category: String(data.get('category')),
      image
    });

    try {
      saveProjects(projects);
    } catch {
      feedback.textContent = 'The photo is too large for browser storage. Use a smaller image or an URL.';
      return;
    }

    renderProjects();
    projectForm.reset();
    feedback.textContent = '';
    dialog.close();
    openView('projects');
  }
});

document.getElementById('settings-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector('.save-button');
  const original = button.textContent;
  button.textContent = 'Saved ✓';
  setTimeout(() => { button.textContent = original; }, 1600);
});

const passwordForm = document.getElementById('password-form');
const passwordFeedback = document.getElementById('password-feedback');

passwordForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const currentPassword = passwordForm.elements.currentPassword.value;
  const newPassword = passwordForm.elements.newPassword.value;
  const confirmPassword = passwordForm.elements.confirmPassword.value;

  if (currentPassword !== getAdminPassword()) {
    passwordFeedback.textContent = 'Current password is incorrect.';
    passwordForm.elements.currentPassword.focus();
    return;
  }

  if (newPassword.length < 8) {
    passwordFeedback.textContent = 'New password must be at least 8 characters.';
    passwordForm.elements.newPassword.focus();
    return;
  }

  if (newPassword !== confirmPassword) {
    passwordFeedback.textContent = 'New passwords do not match.';
    passwordForm.elements.confirmPassword.focus();
    return;
  }

  if (newPassword === currentPassword) {
    passwordFeedback.textContent = 'Choose a password different from your current one.';
    passwordForm.elements.newPassword.focus();
    return;
  }

  try {
    localStorage.setItem(ADMIN_PASSWORD_KEY, newPassword);
  } catch {
    passwordFeedback.textContent = 'Could not save the password in this browser.';
    return;
  }

  passwordForm.reset();
  passwordFeedback.textContent = 'Password updated. Use it the next time you sign in.';
  updateDemoNote();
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

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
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
    const phone = String(appointment.phone || '').trim();
    const phoneDigits = phone.replace(/\D/g, '');
    const whatsappNumber = phoneDigits.length === 8 ? `509${phoneDigits}` : phoneDigits;
    const phoneContent = whatsappNumber.length >= 8 && whatsappNumber.length <= 15
      ? `<a class="appointment-phone" href="https://wa.me/${whatsappNumber}" target="_blank" rel="noopener noreferrer" aria-label="Contact via WhatsApp">${escapeHTML(phone)}</a>`
      : `<span class="appointment-phone unavailable">${phone ? escapeHTML(phone) : 'Not provided'}</span>`;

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
          <span class="appointment-phone-label">Phone</span>
          ${phoneContent}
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

const appointmentNotification = document.getElementById('appointment-notification');
const appointmentNotificationMessage = document.getElementById('appointment-notification-message');
const knownAppointmentIds = new Set(getAppointments().map((appointment) => appointment.id));

document.getElementById('notification-dismiss-button').addEventListener('click', () => {
  appointmentNotification.hidden = true;
});

document.getElementById('notification-view-button').addEventListener('click', () => {
  appointmentNotification.hidden = true;
  openView('appointments');
  document.getElementById('appointments-view').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

window.addEventListener('storage', (event) => {
  if (event.key !== 'roodone-appointments') return;

  const appointments = getAppointments();
  const newAppointments = appointments.filter((appointment) => !knownAppointmentIds.has(appointment.id));
  knownAppointmentIds.clear();
  appointments.forEach((appointment) => knownAppointmentIds.add(appointment.id));
  renderAppointments();

  if (!newAppointments.length) return;

  const message = newAppointments.length === 1
    ? `${newAppointments[0].name} · ${newAppointments[0].service}`
    : `${newAppointments.length} new appointments received`;
  appointmentNotificationMessage.textContent = message;
  appointmentNotification.hidden = false;
});
