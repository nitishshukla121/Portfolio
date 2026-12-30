/* ========================================
   FRAMER-INSPIRED PORTFOLIO - MAIN JAVASCRIPT
   ======================================== */

(function() {
  'use strict';

  // ========================================
  // UTILITIES
  // ========================================
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
  const lerp = (a, b, t) => a + (b - a) * t;
  const random = (min, max) => Math.random() * (max - min) + min;

  // Throttle function
  const throttle = (fn, limit) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        fn(...args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  // Debounce function
  const debounce = (fn, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  };

  // Check reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth < 768;
  const isTouch = () => 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // ========================================
  // STATE
  // ========================================
  const state = {
    cursor: { x: 0, y: 0, targetX: 0, targetY: 0 },
    scrollY: 0,
    isScrolling: false,
    magneticElements: [],
    revealElements: [],
    statCounters: [],
    proficiencyBars: [],
    heroCanvas: null,
    heroCtx: null,
    heroParticles: [],
    contactCanvas: null,
    contactCtx: null,
    contactParticles: [],
    animationId: null,
    contactAnimationId: null,
    modalOpen: false,
    currentProject: null
  };

  // ========================================
  // CUSTOM CURSOR
  // ========================================
  function initCursor() {
    if (prefersReducedMotion || isTouch() || isMobile()) {
      document.body.style.cursor = 'auto';
      const cursorEl = $('.cursor');
      if (cursorEl) cursorEl.style.display = 'none';
      return;
    }

    const cursorDot = $('.cursor-dot');
    const cursorRing = $('.cursor-ring');

    document.addEventListener('mousemove', (e) => {
      state.cursor.targetX = e.clientX;
      state.cursor.targetY = e.clientY;
    });

    // Magnetic elements
    state.magneticElements = $$('[data-magnetic]');
    state.magneticElements.forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      el.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
      el.addEventListener('mouseup', () => document.body.classList.remove('cursor-click'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-click'));
    });

    // Links and buttons
    $$('a, button, .project-card, .skill-bubble, .highlight, .contact-method, .social-link, .filter-btn, .nav-link, .timeline-content').forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    function animateCursor() {
      state.cursor.x = lerp(state.cursor.x, state.cursor.targetX, 0.2);
      state.cursor.y = lerp(state.cursor.y, state.cursor.targetY, 0.2);

      if (cursorDot) {
        cursorDot.style.transform = `translate(${state.cursor.x}px, ${state.cursor.y}px) translate(-50%, -50%)`;
      }
      if (cursorRing) {
        cursorRing.style.transform = `translate(${state.cursor.x}px, ${state.cursor.y}px) translate(-50%, -50%)`;
      }

      // Magnetic effect
      state.magneticElements.forEach(el => {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const distX = state.cursor.x - centerX;
        const distY = state.cursor.y - centerY;
        const distance = Math.sqrt(distX * distX + distY * distY);
        const maxDistance = 80;

        if (distance < maxDistance) {
          const strength = (1 - distance / maxDistance) * 0.3;
          const moveX = distX * strength;
          const moveY = distY * strength;
          el.style.transform = `translate(${moveX}px, ${moveY}px)`;
        } else {
          el.style.transform = 'translate(0, 0)';
        }
      });

      requestAnimationFrame(animateCursor);
    }

    animateCursor();
  }

  // ========================================
  // SCROLL PROGRESS
  // ========================================
  function initScrollProgress() {
    const progressBar = $('.scroll-progress');
    if (!progressBar) return;

    const updateProgress = throttle(() => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollTop / docHeight;
      progressBar.style.transform = `scaleX(${progress})`;
    }, 16);

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // ========================================
  // NAVIGATION
  // ========================================
  function initNavigation() {
    const nav = $('.nav');
    const navToggle = $('.nav-toggle');
    const navLinks = $('.nav-links');

    // Scroll effect
    const handleScroll = throttle(() => {
      if (window.scrollY > 20) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    }, 16);

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Mobile menu toggle
    if (navToggle && navLinks) {
      navToggle.addEventListener('click', () => {
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        navToggle.setAttribute('aria-expanded', !isOpen);
        navLinks.classList.toggle('open');
        document.body.style.overflow = isOpen ? '' : 'hidden';
      });

      // Close on link click
      $$('.nav-link', navLinks).forEach(link => {
        link.addEventListener('click', () => {
          navToggle.setAttribute('aria-expanded', 'false');
          navLinks.classList.remove('open');
          document.body.style.overflow = '';
        });
      });
    }

    // Active section highlighting
    const sections = $$('section[id]');
    const navLinksItems = $$('.nav-link');

    const updateActiveLink = throttle(() => {
      const scrollPos = window.scrollY + 100;
      sections.forEach(section => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');
        if (scrollPos >= top && scrollPos < top + height) {
          navLinksItems.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, 100);

    window.addEventListener('scroll', updateActiveLink, { passive: true });
  }

  // ========================================
  // REVEAL ANIMATIONS (IntersectionObserver)
  // ========================================
  function initRevealAnimations() {
    if (prefersReducedMotion) {
      $$('[data-reveal]').forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.revealDelay || 0;
          entry.target.style.transitionDelay = `${delay}ms`;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    $$('[data-reveal]').forEach(el => observer.observe(el));
  }

  // ========================================
  // SPLIT TEXT ANIMATION
  // ========================================
  function initSplitText() {
    if (prefersReducedMotion) return;

    $$('[data-split-text]').forEach(el => {
      const text = el.textContent.trim();
      if (!text) return;

      // Split by words for labels, by lines for titles
      const isTitle = el.classList.contains('section-title') || el.classList.contains('hero-title');
      const parts = isTitle
        ? text.split('\n').filter(l => l.trim()).map(l => l.trim())
        : text.split(' ').filter(w => w.trim());

      el.innerHTML = parts.map(part =>
        `<span>${isTitle ? part : part + ' '}</span>`
      ).join(isTitle ? '' : '');

      // Stagger animation
      const spans = $$('span', el);
      spans.forEach((span, i) => {
        span.style.transitionDelay = `${i * (isTitle ? 100 : 30)}ms`;
      });

      // Observe
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });

      observer.observe(el);
    });
  }

  // ========================================
  // STAT COUNTERS
  // ========================================
  function initStatCounters() {
    state.statCounters = $$('[data-count]');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.dataset.count, 10);
          const duration = 2000;
          const start = performance.now();

          function animate(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
            entry.target.textContent = Math.floor(eased * target);
            if (progress < 1) requestAnimationFrame(animate);
          }

          requestAnimationFrame(animate);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    state.statCounters.forEach(el => observer.observe(el));
  }

  // ========================================
  // PROFICIENCY BARS
  // ========================================
  function initProficiencyBars() {
    state.proficiencyBars = $$('.proficiency-item');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const fill = $('.proficiency-fill', entry.target);
          const targetWidth = fill.style.width;
          fill.style.width = '0%';
          fill.dataset.targetWidth = targetWidth;

          // Force reflow
          fill.offsetHeight;

          setTimeout(() => {
            fill.style.width = targetWidth;
            entry.target.classList.add('is-visible');
          }, 100);

          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    state.proficiencyBars.forEach(el => observer.observe(el));
  }

  // ========================================
  // HERO CANVAS BACKGROUND
  // ========================================
  function initHeroCanvas() {
    if (prefersReducedMotion) return;

    const canvas = $('.hero-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    state.heroCtx = ctx;
    state.heroCanvas = canvas;

    const particles = [];
    const particleCount = isMobile() ? 30 : 60;
    const connectionDistance = 150;
    const mouseInfluence = 200;

    let mouseX = -9999, mouseY = -9999;

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    });

    canvas.addEventListener('mouseleave', () => {
      mouseX = -9999;
      mouseY = -9999;
    });

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = random(0, canvas.width / window.devicePixelRatio);
        this.y = random(0, canvas.height / window.devicePixelRatio);
        this.vx = random(-0.3, 0.3);
        this.vy = random(-0.3, 0.3);
        this.radius = random(1, 3);
        this.opacity = random(0.1, 0.5);
        this.color = Math.random() > 0.5 ? '#00d4aa' : '#a855f7';
      }
      update() {
        // Mouse influence
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouseInfluence) {
          const force = (1 - dist / mouseInfluence) * 0.02;
          this.vx -= dx * force;
          this.vy -= dy * force;
        }

        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.99;
        this.vy *= 0.99;

        // Wrap around
        const w = canvas.width / window.devicePixelRatio;
        const h = canvas.height / window.devicePixelRatio;
        if (this.x < 0) this.x = w;
        if (this.x > w) this.x = 0;
        if (this.y < 0) this.y = h;
        if (this.y > h) this.y = 0;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.opacity;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // Initialize particles
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
    state.heroParticles = particles;

    function animate() {
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;

      ctx.clearRect(0, 0, w, h);

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDistance) {
            const opacity = (1 - dist / connectionDistance) * 0.15;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = '#00d4aa';
            ctx.globalAlpha = opacity;
            ctx.lineWidth = 0.5;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      // Update and draw particles
      particles.forEach(p => {
        p.update();
        p.draw();
      });

      state.animationId = requestAnimationFrame(animate);
    }

    // Handle resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const wasAnimating = !!state.animationId;
        if (wasAnimating) cancelAnimationFrame(state.animationId);
        resize();
        if (wasAnimating) animate();
      }, 100);
    });

    resize();
    animate();
  }

  // ========================================
  // CONTACT CANVAS
  // ========================================
  function initContactCanvas() {
    if (prefersReducedMotion) return;

    const canvas = $('.contact-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    state.contactCtx = ctx;
    state.contactCanvas = canvas;

    const waves = [];
    const waveCount = 3;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    class Wave {
      constructor(index) {
        this.index = index;
        this.amplitude = 30 + index * 20;
        this.frequency = 0.005 + index * 0.002;
        this.speed = 0.02 + index * 0.01;
        this.phase = index * Math.PI * 0.5;
        this.opacity = 0.15 - index * 0.04;
        this.color = index === 0 ? '#00d4aa' : (index === 1 ? '#a855f7' : '#3b82f6');
      }
      draw(time, width, height) {
        ctx.beginPath();
        const yOffset = height * 0.7;

        for (let x = 0; x <= width; x += 2) {
          const y = yOffset + Math.sin(x * this.frequency + time * this.speed + this.phase) * this.amplitude;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();

        const gradient = ctx.createLinearGradient(0, yOffset - this.amplitude, 0, height);
        gradient.addColorStop(0, this.color + '00');
        gradient.addColorStop(1, this.color + Math.floor(this.opacity * 255).toString(16).padStart(2, '0'));

        ctx.fillStyle = gradient;
        ctx.fill();
      }
    }

    for (let i = 0; i < waveCount; i++) {
      waves.push(new Wave(i));
    }

    function animate(time) {
      const w = canvas.width / window.devicePixelRatio;
      const h = canvas.height / window.devicePixelRatio;

      ctx.clearRect(0, 0, w, h);

      waves.forEach(wave => wave.draw(time * 0.001, w, h));

      state.contactAnimationId = requestAnimationFrame(animate);
    }

    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const wasAnimating = !!state.contactAnimationId;
        if (wasAnimating) cancelAnimationFrame(state.contactAnimationId);
        resize();
        if (wasAnimating) animate(0);
      }, 100);
    });

    resize();
    animate(0);
  }

  // ========================================
  // PROJECT FILTERING
  // ========================================
  function initProjectFilter() {
    const filterBtns = $$('.filter-btn');
    const projectCards = $$('.project-card');

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;

        // Update active button
        filterBtns.forEach(b => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', b === btn);
        });

        // Filter cards
        projectCards.forEach(card => {
          const category = card.dataset.category || '';
          const show = filter === 'all' || category.includes(filter);

          if (show) {
            card.classList.remove('hidden');
            // Force reflow for animation
            card.offsetHeight;
            requestAnimationFrame(() => {
              card.style.opacity = '1';
              card.style.transform = 'scale(1)';
            });
          } else {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.95)';
            setTimeout(() => card.classList.add('hidden'), 300);
          }
        });
      });
    });
  }

  // ========================================
  // PROJECT MODAL
  // ========================================
  function initProjectModal() {
    const modal = $('#project-modal');
    const modalClose = $('.modal-close', modal);
    const modalBackdrop = $('.modal-backdrop', modal);
    const modalImage = $('.modal-image', modal);
    const modalTag = $('.modal-tag', modal);
    const modalTitle = $('.modal-title', modal);
    const modalDescription = $('.modal-description', modal);
    const modalTech = $('.modal-tech', modal);
    const modalCodeLink = $('.modal-link:first-child', modal);
    const modalDemoLink = $('.modal-link:last-child', modal);

    if (!modal) return;

    // Expand buttons
    $$('.overlay-expand').forEach((btn, index) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openModal(index);
      });
    });

    // Card click (for keyboard accessibility)
    $$('.project-card').forEach((card, index) => {
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(index);
        }
      });
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `View ${card.querySelector('.card-title')?.textContent || 'project'} details`);
    });

    function openModal(index) {
      const projects = window.portfolioData?.projects || [];
      const project = projects[index];
      if (!project) return;

      state.currentProject = project;
      state.modalOpen = true;

      modalImage.src = project.imageUrl;
      modalImage.alt = project.title;
      modalTag.textContent = project.techStack.split(',')[0];
      modalTitle.textContent = project.title;
      modalDescription.textContent = project.description;
      modalCodeLink.href = project.githubUrl;

      // Tech tags
      const techTags = project.techStack.split(', ').map(tech =>
        `<span class="tech-tag">${tech}</span>`
      ).join('');
      modalTech.innerHTML = techTags;

      // Demo link (if available, otherwise hide)
      if (project.demoUrl) {
        modalDemoLink.href = project.demoUrl;
        modalDemoLink.style.display = 'inline-flex';
      } else {
        modalDemoLink.style.display = 'none';
      }

      modal.hidden = false;
      // Force reflow
      modal.offsetHeight;
      modal.setAttribute('open', '');
      document.body.style.overflow = 'hidden';

      // Focus trap
      modalClose.focus();

      // Lock scroll
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      if (!state.modalOpen) return;

      modal.removeAttribute('open');
      document.body.style.overflow = '';

      setTimeout(() => {
        modal.hidden = true;
        state.modalOpen = false;
        state.currentProject = null;
      }, 300);
    }

    modalClose.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', closeModal);

    // ESC key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.modalOpen) closeModal();
    });

    // Focus trap
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && state.modalOpen) {
        const focusable = modal.querySelectorAll('button, a, input, textarea, select, [tabindex]:not([tabindex="-1"])');
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // ========================================
  // CONTACT FORM
  // ========================================
  function initContactForm() {
    const form = $('.contact-form');
    if (!form) return;

    // Floating labels
    $$('.form-input, .form-textarea', form).forEach(input => {
      // Check initial state
      if (input.value) {
        input.classList.add('has-value');
      }

      input.addEventListener('input', () => {
        input.classList.toggle('has-value', input.value.length > 0);
      });

      input.addEventListener('blur', () => {
        input.classList.toggle('has-value', input.value.length > 0);
      });
    });

    // Form submission
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = $('.btn-submit', form);
      const originalText = submitBtn.innerHTML;

      // Validate
      const inputs = $$('.form-input, .form-textarea', form);
      let isValid = true;
      inputs.forEach(input => {
        if (!input.value.trim()) {
          isValid = false;
          input.style.borderColor = '#ef4444';
        } else {
          input.style.borderColor = '';
        }
      });

      if (!isValid) return;

      // Submit
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="spinner" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke-opacity="0.25"/>
          <path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"/>
        </svg>
        <span>Sending...</span>
      `;

      try {
        const formData = new FormData(form);
        const response = await fetch(form.action, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          submitBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            <span>Sent!</span>
          `;
          form.reset();
          $$('.form-input, .form-textarea', form).forEach(i => i.classList.remove('has-value'));
        } else {
          throw new Error('Submission failed');
        }
      } catch (err) {
        submitBtn.innerHTML = `
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
          <span>Failed. Try again.</span>
        `;
      }

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }, 3000);
    });
  }

  // ========================================
  // SMOOTH SCROLL FOR ANCHOR LINKS
  // ========================================
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (href === '#') return;

        const target = $(href);
        if (target) {
          e.preventDefault();
          const navHeight = $('.nav')?.offsetHeight || 0;
          const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight;
          window.scrollTo({ top: targetPos, behavior: 'smooth' });
        }
      });
    });
  }

  // ========================================
  // PARALLAX EFFECTS
  // ========================================
  function initParallax() {
    if (prefersReducedMotion || isMobile()) return;

    const parallaxElements = $$('[data-float]');

    window.addEventListener('scroll', throttle(() => {
      const scrollY = window.scrollY;

      parallaxElements.forEach(el => {
        const rect = el.getBoundingClientRect();
        const speed = 0.1;
        const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
        el.style.transform = `translateY(${offset}px)`;
      });
    }, 16), { passive: true });
  }

  // ========================================
  // BACK TO TOP
  // ========================================
  function initBackToTop() {
    const backToTop = $('.back-to-top');
    if (!backToTop) return;

    const toggleVisibility = throttle(() => {
      if (window.scrollY > 300) {
        backToTop.style.opacity = '1';
        backToTop.style.visibility = 'visible';
        backToTop.style.transform = 'translateY(0)';
      } else {
        backToTop.style.opacity = '0';
        backToTop.style.visibility = 'hidden';
        backToTop.style.transform = 'translateY(10px)';
      }
    }, 100);

    backToTop.style.transition = 'all 0.3s ease';
    backToTop.style.opacity = '0';
    backToTop.style.visibility = 'hidden';
    backToTop.style.transform = 'translateY(10px)';

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();
  }

  // ========================================
  // IMAGE LAZY LOADING ENHANCEMENT
  // ========================================
  function initImageLoading() {
    $$('img[loading="lazy"]').forEach(img => {
      img.addEventListener('load', () => {
        img.style.opacity = '1';
      });
      img.style.opacity = '0';
      img.style.transition = 'opacity 0.5s ease';
      if (img.complete) img.style.opacity = '1';
    });
  }

  // ========================================
  // THEME TOGGLE (Optional - for future)
  // ========================================
  function initThemeToggle() {
    // Could add a theme toggle button here
    // For now, respecting system preference via CSS
  }

  // ========================================
  // PERFORMANCE MONITORING
  // ========================================
  function initPerformanceMonitoring() {
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach(entry => {
            if (entry.entryType === 'largest-contentful-paint') {
              console.log(`LCP: ${entry.startTime.toFixed(2)}ms`);
            }
            if (entry.entryType === 'first-input') {
              console.log(`FID: ${entry.processingStart - entry.startTime}ms`);
            }
            if (entry.entryType === 'layout-shift' && !entry.hadRecentInput) {
              console.log(`CLS: ${entry.value.toFixed(4)}`);
            }
          });
        });
        observer.observe({ type: 'largest-contentful-paint', buffered: true });
        observer.observe({ type: 'first-input', buffered: true });
        observer.observe({ type: 'layout-shift', buffered: true });
      } catch (e) {
        // Ignore
      }
    }
  }

  // ========================================
  // INITIALIZATION
  // ========================================
  function init() {
    // Wait for DOM
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    // Initialize all modules
    initCursor();
    initScrollProgress();
    initNavigation();
    initRevealAnimations();
    initSplitText();
    initStatCounters();
    initProficiencyBars();
    initHeroCanvas();
    initContactCanvas();
    initProjectFilter();
    initProjectModal();
    initContactForm();
    initSmoothScroll();
    initParallax();
    initBackToTop();
    initImageLoading();
    initThemeToggle();
    initPerformanceMonitoring();

    // Add loaded class for CSS animations
    document.body.classList.add('loaded');

    console.log('🚀 Portfolio initialized - Framer-inspired edition');
  }

  // Start
  init();

  // Expose for debugging
  window.Portfolio = {
    state,
    closeModal: () => {
      const modal = $('#project-modal');
      if (modal && modal.hasAttribute('open')) {
        modal.removeAttribute('open');
        document.body.style.overflow = '';
        setTimeout(() => modal.hidden = true, 300);
      }
    }
  };
})();