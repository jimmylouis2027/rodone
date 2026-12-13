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

const filters = document.querySelectorAll('.filter');
const projects = document.querySelectorAll('.project');

filters.forEach((filter) => {
  filter.addEventListener('click', () => {
    filters.forEach((item) => item.classList.remove('active'));
    filter.classList.add('active');
    const category = filter.dataset.filter;

    projects.forEach((project) => {
      const visible = category === 'all' || project.dataset.category === category;
      project.classList.toggle('hidden', !visible);
    });
  });
});

const revealObserver = new IntersectionObserver((entries) => {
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

document.querySelectorAll('.project-image').forEach((button) => {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightbox.showModal();
  });
});

closeLightbox.addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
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
