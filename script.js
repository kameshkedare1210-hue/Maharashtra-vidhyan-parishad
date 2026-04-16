const API_BASE = 'http://localhost:5000';

const FIELDS = ['name', 'email', 'phone', 'city', 'qualification', 'experience'];

function showAlert(message, type = 'success') {
  const existing = document.querySelector('.alert-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `alert-toast alert-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastIn 0.3s ease-out reverse';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return /^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''));
}

function validateForm(form) {
  const data = new FormData(form);
  let isValid = true;
  const errors = {};

  const name = data.get('name')?.trim();
  const email = data.get('email')?.trim();
  const phone = data.get('phone')?.trim().replace(/\s/g, '');
  const city = data.get('city')?.trim();
  const qualification = data.get('qualification')?.trim();
  const experience = data.get('experience')?.trim();

  if (!name || name.length < 2) {
    errors.name = 'Please enter a valid full name (min 2 characters)';
    isValid = false;
  }
  if (!email) {
    errors.email = 'Email is required';
    isValid = false;
  } else if (!validateEmail(email)) {
    errors.email = 'Please enter a valid email address';
    isValid = false;
  }
  if (!phone) {
    errors.phone = 'Phone is required';
    isValid = false;
  } else if (!validatePhone(phone)) {
    errors.phone = 'Please enter a valid 10-digit mobile number';
    isValid = false;
  }
  if (!city || city.length < 2) {
    errors.city = 'Please enter your city';
    isValid = false;
  }
  if (!qualification || qualification.length < 2) {
    errors.qualification = 'Please enter your qualification';
    isValid = false;
  }
  if (!experience || experience.length < 2) {
    errors.experience = 'Please describe your experience';
    isValid = false;
  }

  FIELDS.forEach((field) => {
    const el = form.querySelector(`#${field}-error`);
    if (el) {
      el.textContent = errors[field] || '';
      el.classList.toggle('hidden', !errors[field]);
      const input = form.querySelector(`[name="${field}"]`);
      if (input) {
        input.classList.toggle('border-red-500', !!errors[field]);
        input.classList.toggle('focus:border-red-500', !!errors[field]);
      }
    }
  });

  return isValid;
}

function setLoading(btn, loading) {
  const text = btn.querySelector('#btn-text');
  const spinner = btn.querySelector('#btn-spinner');
  if (!text || !spinner) return;
  btn.disabled = loading;
  text.classList.toggle('hidden', loading);
  spinner.classList.toggle('hidden', !loading);
}

function clearForm(form) {
  form.reset();
  FIELDS.forEach((field) => {
    const el = form.querySelector(`#${field}-error`);
    const input = form.querySelector(`[name="${field}"]`);
    if (el) el.classList.add('hidden');
    if (input) {
      input.classList.remove('border-red-500', 'focus:border-red-500');
    }
  });
}

function initForm(formId, endpoint, roleName) {
  const form = document.getElementById(formId);
  const submitBtn = form?.querySelector('#submit-btn');

  if (!form || !submitBtn) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm(form)) return;

    setLoading(submitBtn, true);

    const data = Object.fromEntries(new FormData(form));
    Object.keys(data).forEach((k) => (data[k] = data[k].trim()));
    data.phone = data.phone.replace(/\s/g, '');

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        showAlert(`${roleName} registration successful! We will get in touch soon.`, 'success');
        clearForm(form);
      } else {
        showAlert(json.message || 'Registration failed. Please try again.', 'error');
      }
    } catch (err) {
      showAlert(
        err.message?.includes('fetch') || err.message?.includes('Failed')
          ? 'Unable to connect. Please ensure the server is running on http://localhost:5000'
          : 'Something went wrong. Please try again.',
        'error'
      );
    } finally {
      setLoading(submitBtn, false);
    }
  });
}

// Global UI interactions for navbar, language toggle, smooth scroll, and animations
document.addEventListener('DOMContentLoaded', () => {
  const navbar = document.getElementById('navbar');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });

    // Close mobile menu on link click
    mobileMenu.querySelectorAll('a[href^="#"], a[href^="volunteer"], a[href^="educator"]').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });
  }

  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('nav-glass-scrolled', window.scrollY > 50);
    };
    onScroll();
    window.addEventListener('scroll', onScroll);
  }

  // Smooth scroll for in-page anchors
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const section = document.querySelector(targetId);
      if (!section) return;
      e.preventDefault();
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Language toggle (English / Marathi) for elements with data-en / data-mr
  const langToggle = document.getElementById('lang-toggle');
  const langToggleMobile = document.getElementById('lang-toggle-mobile');
  const langToggleLabel = document.getElementById('lang-toggle-label');
  const langToggleMobileLabel = document.getElementById('lang-toggle-mobile-label');

  let currentLang = 'en';

  const applyLanguage = (lang) => {
    document.querySelectorAll('[data-en]').forEach((el) => {
      const en = el.getAttribute('data-en');
      const mr = el.getAttribute('data-mr');
      if (lang === 'mr' && mr) {
        el.textContent = mr;
      } else if (en) {
        el.textContent = en;
      }
    });

    if (langToggleLabel) {
      langToggleLabel.textContent = lang === 'en' ? 'मराठी' : 'English';
    }
    if (langToggleMobileLabel) {
      langToggleMobileLabel.textContent = lang === 'en' ? 'मराठी' : 'English';
    }
  };

  const toggleLanguage = () => {
    currentLang = currentLang === 'en' ? 'mr' : 'en';
    applyLanguage(currentLang);
  };

  if (langToggle) {
    langToggle.addEventListener('click', toggleLanguage);
  }
  if (langToggleMobile) {
    langToggleMobile.addEventListener('click', toggleLanguage);
  }

  // Ensure default language is English on load
  applyLanguage(currentLang);

  // Fade-in on scroll for sections/cards
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  const statEls = document.querySelectorAll('.stat-number[data-count-target]');
  let countersStarted = false;

  const startCounters = () => {
    if (countersStarted) return;
    countersStarted = true;
    statEls.forEach((el) => {
      const target = Number(el.getAttribute('data-count-target') || '0');
      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const value = Math.floor(target * progress);
        el.textContent = value.toLocaleString('en-IN');
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    });
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            if (entry.target.id === 'stats') {
              startCounters();
            }
          }
        });
      },
      {
        threshold: 0.2,
      }
    );

    revealEls.forEach((el) => observer.observe(el));

    const statsSection = document.getElementById('stats');
    if (statsSection) observer.observe(statsSection);
  } else {
    // Fallback: show all immediately and start counters
    revealEls.forEach((el) => el.classList.add('visible'));
    startCounters();
  }
});
