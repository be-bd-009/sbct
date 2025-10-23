// Mobile nav toggle
document.addEventListener('DOMContentLoaded', function () {
  // Hide Uiverse loader after page load with fade-out
  const uiverse = document.getElementById('uiverse-loader');
  if (uiverse) {
    // wait 1.5s then add hidden class to fade and remove after transition
    setTimeout(() => {
      uiverse.classList.add('uiverse-hidden');
      setTimeout(() => {
        uiverse.remove();
      }, 500);
    }, 1500);
  }
  const navToggle = document.getElementById('nav-toggle');
  const navList = document.querySelector('.nav-list');
  navToggle && navToggle.addEventListener('click', () => {
    navList.classList.toggle('open');
  });

  // Inject current year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Smooth scroll for internal links
  const internalLinks = document.querySelectorAll('a[href^="#"]');
  internalLinks.forEach(a => {
    a.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // close nav on mobile
        if (navList.classList.contains('open')) navList.classList.remove('open');
      }
    });
  });

  // Header compact on scroll
  const header = document.querySelector('.site-header');
  const compactThreshold = 80;
  function onScrollHeader() {
    if (window.scrollY > compactThreshold) header.classList.add('compact'); else header.classList.remove('compact');
  }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // Active nav link based on section in view
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  function updateActiveLink() {
    const scrollPos = window.scrollY + window.innerHeight / 6;
    let currentId = sections[0] && sections[0].id;
    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      const top = window.scrollY + rect.top;
      if (scrollPos >= top) currentId = sec.id;
    }
    internalLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  // Simple slider above footer
  const slider = document.getElementById('main-slider');
  if (slider) {
    const slides = Array.from(slider.querySelectorAll('.slide'));
    const dotsWrap = document.getElementById('slider-dots');
    const prev = document.querySelector('.slider-prev');
    const next = document.querySelector('.slider-next');
    let current = 0;
    let timer = null;

    function goTo(i) {
      slides.forEach((s, idx) => s.classList.toggle('active', idx === i));
      const dots = dotsWrap ? Array.from(dotsWrap.children) : [];
      dots.forEach((d, idx) => d.classList.toggle('active', idx === i));
      current = i;
    }

    function nextSlide() {
      goTo((current + 1) % slides.length);
    }

    // build dots
    if (dotsWrap) {
      slides.forEach((s, idx) => {
        const d = document.createElement('button');
        d.className = 'slider-dot';
        d.addEventListener('click', () => { goTo(idx); resetTimer(); });
        dotsWrap.appendChild(d);
      });
    }

    prev && prev.addEventListener('click', () => { goTo((current - 1 + slides.length) % slides.length); resetTimer(); });
    next && next.addEventListener('click', () => { nextSlide(); resetTimer(); });

    function resetTimer() {
      clearInterval(timer);
      timer = setInterval(nextSlide, 3000);
    }

    // start
    goTo(0);
    timer = setInterval(nextSlide, 3000);

    // pause on hover
    slider.addEventListener('mouseenter', () => clearInterval(timer));
    slider.addEventListener('mouseleave', () => resetTimer());
  }

  // Dark mode toggle
  const themeToggle = document.getElementById('input');
  const root = document.documentElement;
  const saved = localStorage.getItem('sbct-theme');
  if (saved === 'dark') {
    root.classList.add('dark-theme');
    if (themeToggle) themeToggle.checked = true;
  }
  if (themeToggle) {
    themeToggle.addEventListener('change', function () {
      if (this.checked) {
        root.classList.add('dark-theme');
        localStorage.setItem('sbct-theme', 'dark');
      } else {
        root.classList.remove('dark-theme');
        localStorage.setItem('sbct-theme', 'light');
      }
    });
  }

  // Parallax hero (subtle)
  const heroBg = document.querySelector('.hero-bg');
  function onParallax() {
    if (!heroBg) return;
    const sc = window.scrollY;
    heroBg.style.transform = `translateY(${Math.min(sc * 0.15, 60)}px)`;
  }
  window.addEventListener('scroll', onParallax, { passive: true });
  onParallax();

  // Section entrance observer
  const io = new IntersectionObserver(entries => {
    entries.forEach(ent => {
      if (ent.isIntersecting) ent.target.classList.add('in-view');
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('section').forEach(s => io.observe(s));

  // Slider touch support (swipe)
  if (slider) {
    let startX = 0; let canSwipe = false;
    slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; canSwipe = true; clearInterval(timer); });
    slider.addEventListener('touchmove', e => { if (!canSwipe) return; const dx = e.touches[0].clientX - startX; if (Math.abs(dx) > 50) { if (dx > 0) goTo((current - 1 + slides.length) % slides.length); else nextSlide(); canSwipe = false; resetTimer(); } });
    slider.addEventListener('touchend', () => { canSwipe = false; resetTimer(); });
  }

  // Contact form handling (basic client-side validation + fake submit)
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if (!name || !email || !message) {
        status.textContent = 'Please fill out all fields.';
        status.style.color = 'crimson';
        return;
      }
      // simple email check
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        status.textContent = 'Please enter a valid email address.';
        status.style.color = 'crimson';
        return;
      }
      // Simulate sending
      status.style.color = '#111827';
      status.textContent = 'Sending message...';
      setTimeout(() => {
        status.style.color = 'green';
        status.textContent = 'Message sent — we will contact you soon.';
        form.reset();
      }, 900);
    });
  }
});
