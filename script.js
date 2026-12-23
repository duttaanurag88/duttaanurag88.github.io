/* ============================================================
   Anurag Dutta — Interactive Portfolio Engine (Vanilla JS)
   ============================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const GITHUB_URL = 'https://github.com/duttaanurag88';

  const body = document.body;
  const header = document.getElementById('header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const topRingFg = document.getElementById('top-ring-fg');
  const railPercent = document.getElementById('rail-percent');
  const toastEl = document.getElementById('toast');
  const menuBtn = document.querySelector('.menu');
  const navLinks = document.getElementById('nav-links');

  const RING_CIRCUMFERENCE = 2 * Math.PI * 16; // 100.53

  /* ---------- Utilities ---------- */
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    }
  };

  /* ---------- Footer Year & Live IST Clock ---------- */
  const yearNode = document.getElementById('year');
  if (yearNode) yearNode.textContent = new Date().getFullYear();

  const clockNode = document.getElementById('footer-clock');
  const updateClock = () => {
    if (!clockNode) return;
    try {
      const now = new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      clockNode.textContent = `IST ${now}`;
    } catch {
      clockNode.textContent = new Date().toTimeString().slice(0, 8);
    }
  };
  updateClock();
  setInterval(updateClock, 1000);

  /* ---------- Mobile Menu ---------- */
  menuBtn?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  navLinks?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- FX Toggle ---------- */
  const fxToggle = document.getElementById('fx-toggle');
  const fxState = document.getElementById('fx-state');
  let fxEnabled = !prefersReducedMotion;
  try {
    const saved = localStorage.getItem('portfolio-fx');
    if (saved === 'off') fxEnabled = false;
    if (saved === 'on' && !prefersReducedMotion) fxEnabled = true;
  } catch { /* ignore storage errors */ }

  const applyFxState = () => {
    body.dataset.fx = fxEnabled ? 'on' : 'off';
    if (fxState) fxState.textContent = fxEnabled ? 'ON' : 'OFF';
  };
  applyFxState();

  const toggleFx = () => {
    fxEnabled = !fxEnabled;
    applyFxState();
    try { localStorage.setItem('portfolio-fx', fxEnabled ? 'on' : 'off'); } catch { /* ignore */ }
    showToast(fxEnabled ? 'Visual FX enabled' : 'Visual FX paused');
  };
  fxToggle?.addEventListener('click', toggleFx);

  /* ---------- Interactive Constellation Canvas ---------- */
  const canvas = document.getElementById('bg-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let particles = [];
    const mouse = { x: -9999, y: -9999 };
    let rafId = null;

    const createParticles = () => {
      const count = Math.min(68, Math.max(26, Math.floor((width * height) / 22000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34,
        vy: (Math.random() - 0.5) * 0.34,
        r: Math.random() * 1.6 + 0.7,
        hue: Math.random() > 0.45 ? '169, 156, 255' : '98, 217, 209',
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });
    window.addEventListener('pointerleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    const step = () => {
      if (fxEnabled && !document.hidden) {
        ctx.clearRect(0, 0, width, height);
        const maxDist = width < 700 ? 95 : 132;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          // Subtle mouse repulsion / attraction glow
          const dxm = mouse.x - p.x;
          const dym = mouse.y - p.y;
          const dm = Math.hypot(dxm, dym);
          if (dm < 170 && dm > 1) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(98, 217, 209, ${(1 - dm / 170) * 0.2})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.hue}, 0.58)`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < maxDist) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(148, 145, 240, ${(1 - dist / maxDist) * 0.14})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
  }

  /* ---------- Cursor Glow & Spotlight Cards ---------- */
  const cursorGlow = document.getElementById('cursor-glow');
  if (!isTouch && !prefersReducedMotion) {
    let gx = -9999;
    let gy = -9999;
    let tx = -9999;
    let ty = -9999;

    document.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (cursorGlow && fxEnabled) cursorGlow.style.opacity = '1';
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      if (cursorGlow) cursorGlow.style.opacity = '0';
    });

    const animateGlow = () => {
      if (cursorGlow && fxEnabled) {
        gx += (tx - gx) * 0.12;
        gy += (ty - gy) * 0.12;
        cursorGlow.style.transform = `translate3d(${gx - 220}px, ${gy - 220}px, 0)`;
      }
      requestAnimationFrame(animateGlow);
    };
    requestAnimationFrame(animateGlow);

    // Radial spotlight tracking on cards
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });

    // Subtle 3D tilt on cards
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (!fxEnabled) return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });

    // Magnetic buttons
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        if (!fxEnabled) return;
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    // Hero portrait & floating chip parallax
    const heroStage = document.getElementById('hero-stage');
    const heroTilt = document.getElementById('hero-tilt');
    const floatChips = heroStage ? Array.from(heroStage.querySelectorAll('.float[data-depth]')) : [];

    heroStage?.addEventListener('pointermove', (e) => {
      if (!fxEnabled) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      if (heroTilt) {
        heroTilt.style.transform = `rotateY(${(nx * 14).toFixed(2)}deg) rotateX(${(-ny * 10).toFixed(2)}deg)`;
      }
      floatChips.forEach((chip) => {
        const depth = Number(chip.dataset.depth || 0.05) * 260;
        chip.style.transform = `translate3d(${(nx * depth).toFixed(1)}px, ${(ny * depth).toFixed(1)}px, 0)`;
      });
    });

    heroStage?.addEventListener('pointerleave', () => {
      if (heroTilt) heroTilt.style.transform = '';
      floatChips.forEach((chip) => { chip.style.transform = ''; });
    });
  }

  /* ---------- Scroll Choreography (Progress, Parallax, Spy) ---------- */
  const signature = document.getElementById('signature-parallax');
  const journey = document.getElementById('journey');
  const spySections = Array.from(document.querySelectorAll('[data-spy]'));
  const navSpyLinks = Array.from(document.querySelectorAll('.links a[data-section]'));
  const railDots = Array.from(document.querySelectorAll('.rail-dot[data-rail]'));

  let scrollTicking = false;
  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

    document.documentElement.style.setProperty('--scroll-y', `${scrollY}px`);
    header?.classList.toggle('scrolled', scrollY > 24);

    if (progressBar) progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    if (topRingFg) {
      topRingFg.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
    }
    if (railPercent) {
      railPercent.textContent = `${String(Math.round(ratio * 100)).padStart(2, '0')}%`;
    }

    // Subtle scroll-linked parallax on journey background code
    if (journey) {
      const rect = journey.getBoundingClientRect();
      const progress = Math.min(1, Math.max(-1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
      journey.style.setProperty('--scroll-p', progress.toFixed(3));
    }

    // Signature drift
    if (signature && !prefersReducedMotion && fxEnabled) {
      const rect = signature.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        const offset = (rect.top / window.innerHeight - 0.5) * -28;
        signature.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
    }

    // Active section scroll spy
    const probe = scrollY + window.innerHeight * 0.34;
    let currentId = 'home';
    for (const sec of spySections) {
      if (sec.offsetTop <= probe) currentId = sec.id;
    }
    navSpyLinks.forEach((a) => a.classList.toggle('active', a.dataset.section === currentId));
    railDots.forEach((d) => d.classList.toggle('active', d.dataset.rail === currentId));

    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  /* ---------- Staggered Scroll Reveals & Counters ---------- */
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    Array.from(group.children).forEach((child, idx) => {
      child.style.setProperty('--delay', `${Math.min(idx * 75, 420)}ms`);
    });
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

  document.querySelectorAll('[data-reveal]').forEach((el) => revealObserver.observe(el));

  // Count-up stat numbers
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      statObserver.unobserve(el);
      const target = Number(el.dataset.count || 0);
      const suffix = el.dataset.suffix || '';
      if (prefersReducedMotion) {
        el.textContent = `${target}${suffix}`;
        return;
      }
      const start = performance.now();
      const duration = 950;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.4 });

  document.querySelectorAll('.stat-num[data-count]').forEach((el) => statObserver.observe(el));

  /* ---------- Cyber Text Scramble ---------- */
  const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_';
  const scrambleText = (el) => {
    if (prefersReducedMotion || !fxEnabled) return;
    const target = el.dataset.scramble;
    if (!target || el.dataset.scrambling === '1') return;
    el.dataset.scrambling = '1';
    let iter = 0;
    const interval = setInterval(() => {
      el.textContent = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '&' || ch === "'") return ch;
          if (idx < iter) return target[idx];
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join('');
      iter += 0.6;
      if (iter >= target.length) {
        clearInterval(interval);
        el.textContent = target;
        el.dataset.scrambling = '0';
      }
    }, 28);
  };

  document.querySelectorAll('[data-scramble]').forEach((el) => {
    el.addEventListener('pointerenter', () => scrambleText(el));
  });

  /* ---------- Role Typing Effect ---------- */
  const roleNode = document.getElementById('typed-role');
  if (roleNode && !prefersReducedMotion) {
    const roles = ['Software Developer', 'Web Developer', 'Problem Solver', 'Lifelong Learner'];
    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = true;
    const type = () => {
      const current = roles[roleIndex];
      if (deleting) {
        charIndex--;
        roleNode.textContent = current.slice(0, Math.max(0, charIndex));
        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
        setTimeout(type, 48);
      } else {
        const next = roles[roleIndex];
        charIndex++;
        roleNode.textContent = next.slice(0, charIndex);
        if (charIndex >= next.length) {
          deleting = true;
          setTimeout(type, 1550);
        } else {
          setTimeout(type, 78);
        }
      }
    };
    setTimeout(type, 1800);
  }

  /* ---------- Hero Terminal Chip Cycler ---------- */
  const heroChip = document.getElementById('hero-terminal-chip');
  const heroCmdText = document.getElementById('hero-cmd-text');
  const heroCommands = [
    'const goal = "build something meaningful";',
    'stack = ["Python", "JavaScript", "HTML", "CSS", "SQL"]',
    'git commit -m "learn, build, improve"',
    'status: "open to learning & building"',
  ];
  let heroCmdIdx = 0;
  heroChip?.addEventListener('click', () => {
    heroCmdIdx = (heroCmdIdx + 1) % heroCommands.length;
    if (heroCmdText) heroCmdText.textContent = heroCommands[heroCmdIdx];
    showToast(`Snippet ${heroCmdIdx + 1}/${heroCommands.length}`);
  });

  /* ---------- Interactive Mini Developer Console ---------- */
  const consoleOut = document.getElementById('console-output');
  const consoleForm = document.getElementById('console-form');
  const consoleInput = document.getElementById('console-input');
  const consoleClear = document.getElementById('console-clear');

  const appendLine = (text, cls = '') => {
    if (!consoleOut) return;
    const div = document.createElement('div');
    div.className = `console-line ${cls}`;
    div.textContent = text;
    consoleOut.appendChild(div);
    consoleOut.scrollTop = consoleOut.scrollHeight;
  };

  const appendCmd = (cmd) => {
    if (!consoleOut) return;
    const div = document.createElement('div');
    div.className = 'console-line cmd';
    const p = document.createElement('span');
    p.textContent = '❯';
    div.appendChild(p);
    div.appendChild(document.createTextNode(cmd));
    consoleOut.appendChild(div);
    consoleOut.scrollTop = consoleOut.scrollHeight;
  };

  const cmdHistory = [];
  let historyIdx = -1;

  const runCommand = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    cmdHistory.unshift(raw.trim());
    historyIdx = -1;
    appendCmd(raw.trim());

    switch (cmd) {
      case 'help':
        appendLine('Available commands:', 'accent');
        appendLine('  whoami    — short intro');
        appendLine('  skills    — core technologies');
        appendLine('  projects  — selected builds');
        appendLine('  certs     — certificates & badges');
        appendLine('  github    — print GitHub URL');
        appendLine('  fx        — toggle visual effects');
        appendLine('  date      — current local time (IST)');
        appendLine('  clear     — clear output');
        break;
      case 'whoami':
        appendLine('Anurag Dutta — aspiring software developer based in India.', 'ok');
        appendLine('Focused on learning by building practical web & AI projects.', 'muted');
        break;
      case 'skills':
        appendLine('Core stack: Python, JavaScript, HTML, CSS, SQL', 'ok');
        appendLine('Also exploring: Git, GitHub Copilot, Generative AI, Analytics', 'muted');
        break;
      case 'projects':
        appendLine('01. Fit Track — fitness tracking platform (students, coaches, admins)', 'accent');
        appendLine('02. CareerConnect AI — AI job & internship platform', 'accent');
        break;
      case 'certs':
        appendLine('6 certificates & badges:', 'ok');
        appendLine('  • AI For All — AI Aware & AI Appreciate (Intel · CBSE · Digital India)');
        appendLine('  • Introduction to Generative AI (Google Cloud)');
        appendLine('  • Prompt Engineering with GitHub Copilot (Microsoft Learn)');
        appendLine('  • Explore the Analytics Process (Microsoft Learn)');
        appendLine('  • Foundations of Git (Certification Course)');
        break;
      case 'github':
        appendLine(`→ ${GITHUB_URL}`, 'ok');
        appendLine('Tip: click the GitHub button in the nav or contact card to open.', 'muted');
        break;
      case 'fx':
        toggleFx();
        appendLine(`Visual FX is now ${fxEnabled ? 'ON' : 'OFF'}.`, 'ok');
        break;
      case 'date':
        appendLine(new Date().toString(), 'muted');
        break;
      case 'clear':
        consoleOut.innerHTML = '';
        appendLine('Terminal cleared. Type "help" for commands.', 'muted');
        break;
      default:
        appendLine(`command not found: ${cmd}. Try "help".`, 'muted');
    }
  };

  if (consoleOut) {
    appendLine('anurag.dev shell v2.0 — ready.', 'ok');
    appendLine('Click a chip below or type "help" to explore.', 'muted');
  }

  consoleForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    runCommand(consoleInput.value);
    consoleInput.value = '';
  });

  consoleInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length) {
      e.preventDefault();
      historyIdx = Math.min(cmdHistory.length - 1, historyIdx + 1);
      consoleInput.value = cmdHistory[historyIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      historyIdx = Math.max(-1, historyIdx - 1);
      consoleInput.value = historyIdx === -1 ? '' : cmdHistory[historyIdx];
    }
  });

  document.querySelectorAll('.console-chips button[data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      runCommand(btn.dataset.cmd);
      consoleInput?.focus({ preventScroll: true });
    });
  });

  consoleClear?.addEventListener('click', () => runCommand('clear'));

  /* ---------- Interactive Skills Inspector ---------- */
  const skillData = {
    python: {
      tag: 'PYTHON',
      title: 'Programming & problem solving',
      desc: 'Writing clean logic, practicing core fundamentals, and turning algorithmic thinking into working scripts and applications.',
      code: `def build(idea):\n    return learn(idea) + iterate(idea)\n\nprint(build("useful software"))`,
    },
    javascript: {
      tag: 'JAVASCRIPT',
      title: 'Interactive web experiences',
      desc: 'Powering dynamic interfaces, scroll interactions, DOM logic, and responsive user flows across web applications.',
      code: `const craft = (ui) => ({\n  ...ui,\n  interactive: true,\n  smooth: true,\n});`,
    },
    html: {
      tag: 'HTML5',
      title: 'Semantic web structure',
      desc: 'Structuring accessible, clean, semantic markup that forms a reliable foundation for responsive web projects.',
      code: `<section aria-label="Portfolio">\n  <h1>Turning ideas into reality</h1>\n</section>`,
    },
    css: {
      tag: 'CSS3',
      title: 'Responsive visual design',
      desc: 'Designing polished layouts, smooth animations, dark tech aesthetics, and adaptive interfaces for every screen size.',
      code: `.card:hover {\n  transform: translateY(-6px);\n  border-color: var(--cyan);\n}`,
    },
    sql: {
      tag: 'SQL',
      title: 'Structured data',
      desc: 'Organizing, querying, and understanding relational data to support practical software projects and analytics learning.',
      code: `SELECT project, status\nFROM portfolio\nWHERE curiosity = 'high';`,
    },
  };

  const skillCards = Array.from(document.querySelectorAll('.skill-card[data-skill]'));
  const inspTag = document.getElementById('inspector-tag');
  const inspTitle = document.getElementById('inspector-title');
  const inspDesc = document.getElementById('inspector-desc');
  const inspCode = document.getElementById('inspector-code');

  const selectSkill = (key) => {
    const data = skillData[key];
    if (!data) return;
    skillCards.forEach((c) => {
      const active = c.dataset.skill === key;
      c.classList.toggle('active', active);
      c.setAttribute('aria-pressed', String(active));
    });
    if (inspCode) inspCode.classList.add('inspector-swap');
    setTimeout(() => {
      if (inspTag) inspTag.textContent = data.tag;
      if (inspTitle) inspTitle.textContent = data.title;
      if (inspDesc) inspDesc.textContent = data.desc;
      if (inspCode) {
        inspCode.textContent = data.code;
        inspCode.classList.remove('inspector-swap');
      }
    }, 110);
  };

  skillCards.forEach((card) => {
    card.addEventListener('click', () => selectSkill(card.dataset.skill));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectSkill(card.dataset.skill);
      }
    });
  });

  /* ---------- Certificate Filters with Sliding Pill ---------- */
  const filterWrap = document.querySelector('.cert-filters');
  const filterIndicator = document.querySelector('.filter-indicator');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const certCards = Array.from(document.querySelectorAll('.certificate-card'));

  const positionIndicator = (activeBtn) => {
    if (!filterIndicator || !activeBtn || !filterWrap) return;
    filterIndicator.style.width = `${activeBtn.offsetWidth}px`;
    filterIndicator.style.transform = `translateX(${activeBtn.offsetLeft - 5}px)`;
  };

  const applyFilter = (filter) => {
    filterBtns.forEach((btn) => {
      const isActive = btn.dataset.filter === filter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
      if (isActive) positionIndicator(btn);
    });
    certCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('filtered-out', !match);
      if (match) card.classList.add('visible');
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });
  const initialActiveFilter = document.querySelector('.filter-btn.active');
  if (initialActiveFilter) {
    requestAnimationFrame(() => positionIndicator(initialActiveFilter));
    window.addEventListener('resize', () => {
      const cur = document.querySelector('.filter-btn.active');
      if (cur) positionIndicator(cur);
    }, { passive: true });
  }

  /* ---------- Modal Helper ---------- */
  const closeAllModals = () => {
    document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; });
    body.style.overflow = '';
  };

  const openModal = (modalEl) => {
    if (!modalEl) return;
    closeAllModals();
    modalEl.hidden = false;
    body.style.overflow = 'hidden';
  };

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeAllModals);
  });

  /* ---------- Certificate Lightbox Modal ---------- */
  const certModal = document.getElementById('cert-modal');
  const certModalImg = document.getElementById('cert-modal-img');
  const certModalProvider = document.getElementById('cert-modal-provider');
  const certModalTitle = document.getElementById('cert-modal-title');
  const certModalMeta = document.getElementById('cert-modal-meta');
  const certModalLinks = document.getElementById('cert-modal-links');
  let activeCertIdx = 0;

  const getVisibleCerts = () => certCards.filter((c) => !c.classList.contains('filtered-out'));

  const renderCertModal = (card) => {
    if (!card) return;
    certModalImg.src = card.dataset.preview;
    certModalImg.alt = card.dataset.title;
    certModalProvider.textContent = card.dataset.provider;
    certModalTitle.textContent = card.dataset.title;
    certModalMeta.textContent = card.dataset.meta;
    certModalLinks.innerHTML = '';

    const primaryLink = document.createElement('a');
    primaryLink.href = card.dataset.file;
    primaryLink.target = '_blank';
    primaryLink.rel = 'noreferrer';
    primaryLink.textContent = card.dataset.fileLabel || 'Open file ↗';
    certModalLinks.appendChild(primaryLink);

    if (card.dataset.extra) {
      const extraLink = document.createElement('a');
      extraLink.href = card.dataset.extra;
      extraLink.target = '_blank';
      extraLink.rel = 'noreferrer';
      extraLink.textContent = card.dataset.extraLabel || 'More';
      certModalLinks.appendChild(extraLink);
    }
  };

  certCards.forEach((card) => {
    const trigger = card.querySelector('.certificate-image');
    trigger?.addEventListener('click', () => {
      const visible = getVisibleCerts();
      activeCertIdx = Math.max(0, visible.indexOf(card));
      renderCertModal(card);
      openModal(certModal);
    });
  });

  const stepCert = (dir) => {
    const visible = getVisibleCerts();
    if (!visible.length) return;
    activeCertIdx = (activeCertIdx + dir + visible.length) % visible.length;
    renderCertModal(visible[activeCertIdx]);
  };
  document.getElementById('cert-prev')?.addEventListener('click', () => stepCert(-1));
  document.getElementById('cert-next')?.addEventListener('click', () => stepCert(1));

  /* ---------- Project Inspector Modal ---------- */
  const projectModal = document.getElementById('project-modal');
  const projectDetails = {
    'fit-track': {
      kicker: '01 / WEB APPLICATION',
      title: 'Fit Track',
      desc: 'A fitness tracking platform with dedicated experiences for students, coaches, and administrators.',
      highlights: [
        'Dedicated student view for tracking fitness progress',
        'Coach experience to guide and monitor routines',
        'Administrator interface for structured management',
      ],
      tags: ['HTML', 'CSS', 'JavaScript'],
      link: 'https://github.com/duttaanurag88?tab=repositories',
      linkLabel: 'Find project repository ↗',
      note: 'Replace with the exact Fit Track repository URL when confirmed.',
    },
    careerconnect: {
      kicker: '02 / AI-POWERED PLATFORM',
      title: 'CareerConnect AI',
      desc: 'An AI-powered job and internship platform focused on resume analysis, skill matching, and application tracking.',
      highlights: [
        'Resume analysis workflow focused on actionable insights',
        'Skill matching to connect candidates with relevant roles',
        'Application tracking to keep job and internship searches organized',
      ],
      tags: ['HTML', 'AI', 'Career Tech'],
      link: 'https://github.com/duttaanurag88/CareerConnect-AI',
      linkLabel: 'View on GitHub ↗',
      note: '',
    },
  };

  const openProjectModal = (key) => {
    const data = projectDetails[key];
    if (!data || !projectModal) return;
    document.getElementById('project-modal-kicker').textContent = data.kicker;
    document.getElementById('project-modal-title').textContent = data.title;
    document.getElementById('project-modal-desc').textContent = data.desc;

    const hlWrap = document.getElementById('project-modal-highlights');
    hlWrap.innerHTML = '';
    data.highlights.forEach((item) => {
      const div = document.createElement('div');
      div.textContent = item;
      hlWrap.appendChild(div);
    });

    const tagsWrap = document.getElementById('project-modal-tags');
    tagsWrap.innerHTML = '';
    data.tags.forEach((t) => {
      const s = document.createElement('span');
      s.textContent = t;
      tagsWrap.appendChild(s);
    });

    const link = document.getElementById('project-modal-link');
    link.href = data.link;
    link.textContent = data.linkLabel;

    const note = document.getElementById('project-modal-note');
    note.textContent = data.note;
    note.hidden = !data.note;

    openModal(projectModal);
  };

  document.querySelectorAll('.project-inspect[data-project]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.project));
  });

  /* ---------- Copy GitHub URL Button ---------- */
  const copyBtn = document.getElementById('copy-github-btn');
  const copyLabel = document.getElementById('copy-github-label');
  copyBtn?.addEventListener('click', async () => {
    const ok = await copyText(GITHUB_URL);
    if (ok) {
      if (copyLabel) copyLabel.textContent = '✓ Copied URL';
      showToast('Copied github.com/duttaanurag88');
      setTimeout(() => {
        if (copyLabel) copyLabel.textContent = 'Copy GitHub URL';
      }, 2200);
    } else {
      showToast(GITHUB_URL);
    }
  });

  /* ---------- Command Palette (Ctrl+K / Cmd+K) ---------- */
  const paletteModal = document.getElementById('cmd-palette');
  const paletteInput = document.getElementById('palette-input');
  const paletteList = document.getElementById('palette-list');

  const jumpTo = (selector) => {
    closeAllModals();
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' });
  };

  const actions = [
    { label: 'Go to Home', meta: 'SECTION 00', run: () => jumpTo('#home') },
    { label: 'Go to About & Interactive Terminal', meta: 'SECTION 01', run: () => jumpTo('#about') },
    { label: 'Go to Skills / Toolkit', meta: 'SECTION 02', run: () => jumpTo('#skills') },
    { label: 'Go to Selected Projects', meta: 'SECTION 03', run: () => jumpTo('#projects') },
    { label: 'Go to Certificates & Achievements', meta: 'SECTION 04', run: () => jumpTo('#certificates') },
    { label: 'Go to Contact', meta: 'SECTION 06', run: () => jumpTo('#contact') },
    { label: 'Inspect Project: Fit Track', meta: 'PROJECT', run: () => openProjectModal('fit-track') },
    { label: 'Inspect Project: CareerConnect AI', meta: 'PROJECT', run: () => openProjectModal('careerconnect') },
    { label: 'Filter Certificates: AI & Cloud', meta: 'FILTER', run: () => { applyFilter('ai'); jumpTo('#certificates'); } },
    { label: 'Filter Certificates: Microsoft Learn', meta: 'FILTER', run: () => { applyFilter('microsoft'); jumpTo('#certificates'); } },
    { label: 'Filter Certificates: Show All', meta: 'FILTER', run: () => { applyFilter('all'); jumpTo('#certificates'); } },
    { label: 'Open GitHub Profile', meta: 'EXTERNAL ↗', run: () => { closeAllModals(); window.open(GITHUB_URL, '_blank', 'noreferrer'); } },
    { label: 'Copy GitHub URL', meta: 'ACTION', run: async () => { closeAllModals(); await copyText(GITHUB_URL); showToast('Copied github.com/duttaanurag88'); } },
    { label: 'Toggle Visual FX (Particles / Glow)', meta: 'PREFERENCE', run: () => { closeAllModals(); toggleFx(); } },
  ];

  let filteredActions = [...actions];
  let selectedIdx = 0;

  const renderPalette = () => {
    if (!paletteList) return;
    paletteList.innerHTML = '';
    if (!filteredActions.length) {
      const li = document.createElement('li');
      li.className = 'palette-item';
      li.textContent = 'No matching commands.';
      paletteList.appendChild(li);
      return;
    }
    filteredActions.forEach((act, idx) => {
      const li = document.createElement('li');
      li.className = `palette-item${idx === selectedIdx ? ' selected' : ''}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(idx === selectedIdx));
      const span = document.createElement('span');
      span.textContent = act.label;
      const small = document.createElement('small');
      small.textContent = act.meta;
      li.append(span, small);
      li.addEventListener('click', act.run);
      li.addEventListener('pointerenter', () => {
        selectedIdx = idx;
        paletteList.querySelectorAll('.palette-item').forEach((n, i) => n.classList.toggle('selected', i === idx));
      });
      paletteList.appendChild(li);
    });
  };

  const openPalette = () => {
    openModal(paletteModal);
    if (paletteInput) {
      paletteInput.value = '';
      filteredActions = [...actions];
      selectedIdx = 0;
      renderPalette();
      setTimeout(() => paletteInput.focus(), 20);
    }
  };

  document.getElementById('cmd-trigger')?.addEventListener('click', openPalette);
  document.getElementById('cmd-trigger-mobile')?.addEventListener('click', openPalette);

  paletteInput?.addEventListener('input', () => {
    const q = paletteInput.value.trim().toLowerCase();
    filteredActions = actions.filter((a) => `${a.label} ${a.meta}`.toLowerCase().includes(q));
    selectedIdx = 0;
    renderPalette();
  });

  paletteInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && filteredActions.length) {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % filteredActions.length;
      renderPalette();
    } else if (e.key === 'ArrowUp' && filteredActions.length) {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + filteredActions.length) % filteredActions.length;
      renderPalette();
    } else if (e.key === 'Enter' && filteredActions[selectedIdx]) {
      e.preventDefault();
      filteredActions[selectedIdx].run();
    }
  });

  /* ---------- Global Keyboard Shortcuts ---------- */
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (paletteModal && !paletteModal.hidden) closeAllModals();
      else openPalette();
      return;
    }
    if (e.key === 'Escape') {
      closeAllModals();
      if (navLinks?.classList.contains('open')) {
        navLinks.classList.remove('open');
        menuBtn?.setAttribute('aria-expanded', 'false');
      }
      return;
    }
    if (certModal && !certModal.hidden) {
      if (e.key === 'ArrowRight') stepCert(1);
      if (e.key === 'ArrowLeft') stepCert(-1);
    }
  });
})();
