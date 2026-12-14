const menuButton = document.querySelector('.menu-button');
const navLinks = document.querySelector('.nav-links');

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.querySelector('.menu-label').textContent = open ? 'Menu' : 'Close';
  navLinks.classList.toggle('open', !open);
  document.body.classList.toggle('menu-open', !open);
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.querySelector('.menu-label').textContent = 'Menu';
    navLinks.classList.remove('open');
    document.body.classList.remove('menu-open');
  });
});

const filterContainer = document.querySelector('.filters');
const gallery = document.querySelector('.gallery');
const initialProjectCards = [...gallery.querySelectorAll('.project')].map((element) => {
  const image = element.querySelector('img');
  const title = element.querySelector('.project-meta h3').textContent.trim();
  const category = element.querySelector('.project-meta p').textContent.split(' · ')[0].trim();
  return { element, title, category, image: image.getAttribute('src') };
});
let revealObserver;

function filterProjects(category) {
  filterContainer.querySelectorAll('.filter').forEach((filter) => {
    filter.classList.toggle('active', filter.dataset.filter === category);
  });
  gallery.querySelectorAll('.project').forEach((project) => {
    project.classList.toggle('hidden', category !== 'all' && project.dataset.category !== category);
  });
}

filterContainer.addEventListener('click', (event) => {
  const filter = event.target.closest('.filter');
  if (filter) filterProjects(filter.dataset.filter);
});

function createProjectCard(project, index) {
  const layouts = ['project-tall', 'project-wide', 'project-square'];
  const article = document.createElement('article');
  article.className = `project ${layouts[index % layouts.length]} reveal`;

  const imageButton = document.createElement('button');
  imageButton.type = 'button';
  imageButton.className = 'project-image';
  imageButton.setAttribute('aria-label', `Open ${project.title} project`);

  const image = document.createElement('img');
  image.src = project.image;
  image.alt = `${project.title}, ${project.category} photography by Roodone`;
  image.loading = 'lazy';
  image.decoding = 'async';
  imageButton.append(image);

  const openLabel = document.createElement('span');
  openLabel.className = 'project-open';
  openLabel.textContent = 'View';
  imageButton.append(openLabel);

  const metadata = document.createElement('div');
  metadata.className = 'project-meta';
  const title = document.createElement('h3');
  title.textContent = project.title;
  const category = document.createElement('p');
  category.textContent = project.category;
  metadata.append(title, category);
  article.append(imageButton, metadata);
  return article;
}

function renderProjectFilters(projects) {
  const activeFilter = filterContainer.querySelector('.filter.active');
  const previousCategory = activeFilter ? activeFilter.dataset.filter : 'all';
  const categoryLabels = new Map();
  projects.forEach((project) => {
    const key = project.category.toLocaleLowerCase();
    if (!categoryLabels.has(key)) categoryLabels.set(key, project.category);
  });

  filterContainer.replaceChildren();
  const allFilter = document.createElement('button');
  allFilter.className = 'filter';
  allFilter.type = 'button';
  allFilter.dataset.filter = 'all';
  allFilter.textContent = 'All';
  filterContainer.append(allFilter);

  categoryLabels.forEach((label, key) => {
    const filter = document.createElement('button');
    filter.className = 'filter';
    filter.type = 'button';
    filter.dataset.filter = key;
    filter.textContent = label;
    filterContainer.append(filter);
  });

  const nextActiveFilter = previousCategory === 'all' || categoryLabels.has(previousCategory)
    ? previousCategory
    : 'all';
  filterProjects(nextActiveFilter);
}

function renderAdminProjects() {
  const savedProjects = localStorage.getItem('roodone-admin-projects');
  if (savedProjects === null) return;

  let projects;
  try {
    const parsedProjects = JSON.parse(savedProjects);
    if (!Array.isArray(parsedProjects)) return;
    projects = parsedProjects.filter((project) => project
      && typeof project.title === 'string'
      && typeof project.category === 'string'
      && typeof project.image === 'string');
  } catch {
    return;
  }

  const usedInitialCards = new Set();
  gallery.replaceChildren();
  projects.forEach((project, index) => {
    const categoryKey = project.category.trim().toLocaleLowerCase();
    const initialCard = initialProjectCards.find((card) => !usedInitialCards.has(card.element)
      && card.title === project.title
      && card.category.toLocaleLowerCase() === categoryKey
      && card.image === project.image);
    const card = initialCard
      ? initialCard.element
      : createProjectCard(project, index);
    if (initialCard) usedInitialCards.add(initialCard.element);
    card.dataset.category = categoryKey;
    gallery.append(card);
  });

  if (!projects.length) {
    const emptyState = document.createElement('p');
    emptyState.className = 'gallery-empty';
    emptyState.textContent = 'No projects to display yet.';
    gallery.append(emptyState);
  }

  renderProjectFilters(projects);
  if (revealObserver) gallery.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
}

renderAdminProjects();
window.addEventListener('storage', (event) => {
  if (event.key === 'roodone-admin-projects') renderAdminProjects();
});

revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox.querySelector('img');
const closeLightbox = document.querySelector('.lightbox-close');

gallery.addEventListener('click', (event) => {
  const button = event.target.closest('.project-image');
  if (!button) return;
  const image = button.querySelector('img');
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightbox.showModal();
});

closeLightbox.addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

const serviceList = document.querySelector('.services .service-list');

const defaultPublicServices = [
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

function getPublicServices() {
  const savedServices = localStorage.getItem('roodone-admin-services');
  if (savedServices === null) return [...defaultPublicServices];

  try {
    const services = JSON.parse(savedServices);
    return Array.isArray(services)
      ? services.filter((service) => service
        && typeof service.name === 'string'
        && service.name.trim()
        && (service.price === null || (Number.isFinite(service.price) && service.price >= 0)))
        .map((service) => {
          const name = service.name.trim();
          const defaultService = defaultPublicServices.find((item) => item.name === name);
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
      : [...defaultPublicServices];
  } catch {
    return [...defaultPublicServices];
  }
}

function formatPublicServicePrice(price) {
  return price === null
    ? 'Tailored quote'
    : `From $${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

function renderPublicServices() {
  if (!serviceList) return;
  const services = getPublicServices();
  serviceList.replaceChildren();

  if (!services.length) {
    const emptyState = document.createElement('p');
    emptyState.className = 'service-empty';
    emptyState.textContent = 'No services available.';
    serviceList.append(emptyState);
    return;
  }

  services.forEach((service, index) => {
    const article = document.createElement('article');
    article.className = 'service reveal';

    const number = document.createElement('span');
    number.textContent = String(index + 1).padStart(2, '0');
    const title = document.createElement('h3');
    title.textContent = service.title;
    const description = document.createElement('p');
    description.textContent = service.description;
    const price = document.createElement('b');
    price.textContent = formatPublicServicePrice(service.price);

    article.append(number, title, description, price);
    serviceList.append(article);
  });

  serviceList.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
}

renderPublicServices();
window.addEventListener('storage', (event) => {
  if (event.key === 'roodone-admin-services') renderPublicServices();
});

const CONTACTS_KEY = 'roodone-admin-contacts';
const defaultContacts = {
  email: 'hello@roodone.com',
  instagram: '',
  facebook: '',
  pinterest: ''
};

function getPublicContacts() {
  const savedContacts = localStorage.getItem(CONTACTS_KEY);
  if (savedContacts === null) return { ...defaultContacts };

  try {
    const contacts = JSON.parse(savedContacts);
    return Object.fromEntries(Object.keys(defaultContacts).map((key) => [
      key,
      contacts && typeof contacts[key] === 'string' ? contacts[key].trim() : ''
    ]));
  } catch {
    return { ...defaultContacts };
  }
}

function renderPublicContacts() {
  const contacts = getPublicContacts();
  const emailLink = document.getElementById('contact-email-link');
  if (emailLink) {
    emailLink.hidden = !contacts.email;
    emailLink.href = contacts.email ? `mailto:${contacts.email}` : '';
    const label = document.createTextNode(contacts.email);
    const arrow = emailLink.querySelector('span');
    emailLink.replaceChildren(label);
    if (contacts.email && arrow) emailLink.append(arrow);
  }

  document.querySelectorAll('#contact-social-links [data-social]').forEach((link) => {
    const url = contacts[link.dataset.social];
    let safeUrl = '';
    if (url) {
      try {
        const parsedUrl = new URL(url);
        if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') safeUrl = parsedUrl.href;
      } catch {
        safeUrl = '';
      }
    }

    link.hidden = !safeUrl;
    link.href = safeUrl || '#';
  });
}

renderPublicContacts();
window.addEventListener('storage', (event) => {
  if (event.key === CONTACTS_KEY) renderPublicContacts();
});

const bookingForm = document.getElementById('booking-form');

if (bookingForm) {
  const dateInput = bookingForm.querySelector('[name="date"]');
  const serviceInput = bookingForm.querySelector('[name="service"]');
  const priceOutput = document.getElementById('booking-price');
  const statusOutput = document.getElementById('booking-status');
  const submitButton = bookingForm.querySelector('button[type="submit"]');
  const defaultServices = [
    { name: 'Portrait session', price: 600 },
    { name: 'Editorial shoot', price: 1200 },
    { name: 'Commercial campaign', price: null }
  ];
  const today = new Date();
  const todayISO = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  dateInput.min = todayISO;
  dateInput.value = todayISO;

  function getBookingServices() {
    const savedServices = localStorage.getItem('roodone-admin-services');
    if (savedServices === null) return [...defaultServices];

    try {
      const services = JSON.parse(savedServices);
      return Array.isArray(services)
        ? services.filter((service) => service
          && typeof service.name === 'string'
          && service.name.trim()
          && (service.price === null || (Number.isFinite(service.price) && service.price >= 0)))
          .map((service) => ({ name: service.name.trim(), price: service.price }))
        : [...defaultServices];
    } catch {
      return [...defaultServices];
    }
  }

  function formatBookingPrice(price) {
    return `$${price.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  }

  let bookingServices = [];

  function updateBookingPrice() {
    const service = bookingServices.find((item) => item.name === serviceInput.value);
    priceOutput.textContent = service
      ? service.price === null ? 'Custom quote' : formatBookingPrice(service.price)
      : 'Unavailable';
  }

  function renderBookingServices() {
    const selectedService = serviceInput.value;
    bookingServices = getBookingServices();
    serviceInput.replaceChildren();

    if (!bookingServices.length) {
      serviceInput.add(new Option('No services available', ''));
      serviceInput.disabled = true;
      submitButton.disabled = true;
      priceOutput.textContent = 'Unavailable';
      return;
    }

    bookingServices.forEach((service) => {
      const price = service.price === null ? 'Custom quote' : `from ${formatBookingPrice(service.price)}`;
      serviceInput.add(new Option(`${service.name} — ${price}`, service.name));
    });

    serviceInput.disabled = false;
    submitButton.disabled = false;
    serviceInput.value = bookingServices.some((service) => service.name === selectedService)
      ? selectedService
      : bookingServices[0].name;
    updateBookingPrice();
  }

  serviceInput.addEventListener('change', updateBookingPrice);
  window.addEventListener('storage', (event) => {
    if (event.key === 'roodone-admin-services') renderBookingServices();
  });
  renderBookingServices();

  bookingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(bookingForm);
    const appointment = {
      id: `APT-${Date.now().toString().slice(-6)}`,
      service: String(data.get('service')),
      date: String(data.get('date')),
      time: String(data.get('time')),
      name: String(data.get('name')).trim(),
      email: String(data.get('email')).trim(),
      phone: String(data.get('phone')).trim(),
      notes: String(data.get('notes')).trim(),
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    const existing = JSON.parse(localStorage.getItem('roodone-appointments') || '[]');
    existing.unshift(appointment);
    localStorage.setItem('roodone-appointments', JSON.stringify(existing));

    statusOutput.textContent = `Appointment requested — reference ${appointment.id}.`;
    bookingForm.reset();
    updateBookingPrice();
    dateInput.min = todayISO;
    dateInput.value = todayISO;
  });
}

const carousel = document.querySelector('.hero-carousel');

if (carousel) {
  const slides = [...carousel.querySelectorAll('.hero-slide')];
  const dots = [...carousel.querySelectorAll('.carousel-dot')];
  const count = carousel.querySelector('.hero-slide-count');
  const previousButton = carousel.querySelector('.carousel-prev');
  const nextButton = carousel.querySelector('.carousel-next');
  let currentSlide = 0;
  let timer;
  let touchStartX = 0;

  function showSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => slide.classList.toggle('active', slideIndex === currentSlide));
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle('active', dotIndex === currentSlide);
      dot.setAttribute('aria-selected', String(dotIndex === currentSlide));
    });
    count.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }

  function restartTimer() {
    window.clearInterval(timer);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = window.setInterval(() => showSlide(currentSlide + 1), 6500);
    }
  }

  previousButton.addEventListener('click', () => {
    showSlide(currentSlide - 1);
    restartTimer();
  });

  nextButton.addEventListener('click', () => {
    showSlide(currentSlide + 1);
    restartTimer();
  });

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      showSlide(index);
      restartTimer();
    });
  });

  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') previousButton.click();
    if (event.key === 'ArrowRight') nextButton.click();
  });

  carousel.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  carousel.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 45) {
      showSlide(currentSlide + (distance < 0 ? 1 : -1));
      restartTimer();
    }
  }, { passive: true });

  carousel.tabIndex = 0;
  restartTimer();
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navLinks.classList.contains('open')) {
    menuButton.click();
  }
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 900 && navLinks.classList.contains('open')) {
    menuButton.click();
  }
});
