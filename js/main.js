(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============ NAV: scrolled state + mobile toggle ============ */
  const siteNav = document.getElementById('siteNav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const onScrollNav = () => {
    siteNav.classList.toggle('scrolled', window.scrollY > 40);
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }));

  /* active link highlight based on visible section */
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-link');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinkEls.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
  sections.forEach(s => navObserver.observe(s));

  /* ============ REVEAL ON SCROLL ============ */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ============ EKG PATH DRAW-ON-LOAD ============ */
  const ekgPath = document.getElementById('ekgPath');
  if (ekgPath) {
    const len = ekgPath.getTotalLength();
    ekgPath.style.strokeDasharray = `${len}`;
    ekgPath.style.strokeDashoffset = `${len}`;
    requestAnimationFrame(() => {
      ekgPath.style.transition = reduceMotion ? 'none' : 'stroke-dashoffset 1.6s cubic-bezier(.16,1,.3,1) 300ms';
      ekgPath.style.strokeDashoffset = '0';
    });
  }

  /* ============ COUNT-UP NUMBERS ============ */
  const countEls = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = target * eased;
      el.textContent = (decimals ? value.toFixed(decimals) : Math.round(value).toLocaleString('nb-NO')) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  countEls.forEach(el => countObserver.observe(el));

  /* ============ SUPPORT PROGRESS BAR ============ */
  const progressFill = document.querySelector('.progress-fill');
  if (progressFill) {
    const progressObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          progressFill.style.width = progressFill.getAttribute('data-progress') + '%';
          progressObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    progressObserver.observe(progressFill);
  }

  /* ============ TIMELINE: draw progress line + active step ============ */
  const timeline = document.getElementById('timeline');
  const timelineProgress = document.getElementById('timelineProgress');
  const timelineSteps = document.querySelectorAll('.timeline-step');

  const updateTimeline = () => {
    if (!timeline || !timelineProgress) return;
    const rect = timeline.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const total = rect.height;
    const visibleStart = viewportH * 0.8;
    const progressed = Math.min(Math.max(visibleStart - rect.top, 0), total);
    const frac = total > 0 ? progressed / total : 0;
    const len = 1000;
    timelineProgress.style.strokeDashoffset = `${len - len * frac}`;

    timelineSteps.forEach(step => {
      const stepRect = step.getBoundingClientRect();
      step.classList.toggle('active', stepRect.top < viewportH * 0.75);
    });
  };
  updateTimeline();
  window.addEventListener('scroll', () => requestAnimationFrame(updateTimeline), { passive: true });
  window.addEventListener('resize', () => requestAnimationFrame(updateTimeline));

  /* ============ TEAM CARD 3D TILT ============ */
  if (!reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      const strength = 10;
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${-y * strength}deg) rotateY(${x * strength}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(700px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }

  /* ============ HERO PARTICLE WAVE CANVAS ============ */
  const canvas = document.getElementById('waveCanvas');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let width, height, dpr;
    let mouseX = 0.5, mouseY = 0.5;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.parentElement.offsetWidth;
      height = canvas.parentElement.offsetHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX / window.innerWidth;
      mouseY = e.clientY / window.innerHeight;
    });

    const layers = [
      { amp: 26, freq: 0.006, speed: 0.012, color: '124,255,0', width: 1.4, yOff: 0.62, particles: true },
      { amp: 40, freq: 0.004, speed: 0.008, color: '224,224,224', width: 1, yOff: 0.74, particles: false },
      { amp: 18, freq: 0.009, speed: 0.02, color: '124,255,0', width: 1, yOff: 0.85, particles: false },
    ];

    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const parallax = (mouseX - 0.5) * 20;

      layers.forEach((layer, li) => {
        ctx.beginPath();
        const baseY = height * layer.yOff;
        for (let x = 0; x <= width; x += 6) {
          const y = baseY + Math.sin(x * layer.freq + t * layer.speed) * layer.amp
                    + Math.sin(x * layer.freq * 2.3 + t * layer.speed * 1.6) * (layer.amp * 0.3);
          if (x === 0) ctx.moveTo(x + parallax * (li + 1) * 0.15, y);
          else ctx.lineTo(x + parallax * (li + 1) * 0.15, y);
        }
        ctx.strokeStyle = `rgba(${layer.color},0.28)`;
        ctx.lineWidth = layer.width;
        ctx.stroke();

        if (layer.particles) {
          for (let x = 0; x <= width; x += 46) {
            const y = baseY + Math.sin(x * layer.freq + t * layer.speed) * layer.amp
                      + Math.sin(x * layer.freq * 2.3 + t * layer.speed * 1.6) * (layer.amp * 0.3);
            const pulse = (Math.sin(t * 0.02 + x * 0.01) + 1) / 2;
            ctx.beginPath();
            ctx.arc(x + parallax * (li + 1) * 0.15, y, 1.3 + pulse * 1.4, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${layer.color},${0.35 + pulse * 0.35})`;
            ctx.fill();
          }
        }
      });

      t += 1;
      requestAnimationFrame(draw);
    };
    draw();
  }

})();
