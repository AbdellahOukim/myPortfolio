/* ============================================================
   Windows 11 / Android Desktop — Portfolio Shell
   Window management, app interactions, boot sequence
   Desktop >=769px = Windows 11, Mobile <=768px = Android
   ============================================================ */

(function () {
  'use strict';

  let zIndex = 10;
  const openApps = new Set();
  let focusedApp = null;

  function isMobile() { return window.innerWidth <= 768; }

  // ─── Boot ───
  function boot() {
    const bootScreen = document.getElementById('boot-screen');
    if (!bootScreen) return init();
    setTimeout(() => {
      bootScreen.classList.add('hidden');
      setTimeout(() => { bootScreen.style.display = 'none'; init(); }, 600);
    }, 2200);
  }

  // ─── Init ───
  function init() {
    initClock();
    initDesktopIcons();
    initTaskbar();
    initAllWindows();
    initPowerPointSlides();
    initClaudeChat();
    initChromeProjects();
    initTerminal();
    initAndroid();

    if (!isMobile()) {
      setTimeout(() => openApp('photoshop'), 400);
    }
  }

  // ─── Clock ───
  function initClock() {
    function update() {
      const now = new Date();
      const h = now.getHours(), m = String(now.getMinutes()).padStart(2, '0');
      const ampm = h >= 12 ? 'PM' : 'AM', h12 = h % 12 || 12;
      const timeEl = document.getElementById('tray-time');
      const dateEl = document.getElementById('tray-date');
      if (timeEl) timeEl.textContent = `${h12}:${m} ${ampm}`;
      if (dateEl) dateEl.textContent = now.toLocaleDateString('en-US');
    }
    update();
    setInterval(update, 10000);
  }

  // ─── Android ───
  function initAndroid() {
    document.querySelectorAll('.android-app').forEach(app => {
      app.addEventListener('click', () => {
        const appId = app.dataset.app;
        if (appId) openApp(appId);
      });
    });
    updateAndroidClock();
    setInterval(updateAndroidClock, 10000);
  }

  function updateAndroidClock() {
    const now = new Date();
    const h = now.getHours(), m = String(now.getMinutes()).padStart(2, '0');
    const clockEl = document.getElementById('android-clock-time');
    const dateEl = document.getElementById('android-clock-date');
    const timeEl = document.getElementById('android-time');
    if (clockEl) clockEl.textContent = `${h}:${m}`;
    if (timeEl) timeEl.textContent = `${h}:${m}`;
    if (dateEl) {
      const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      const months = ['January','February','March','April','May','June',
                      'July','August','September','October','November','December'];
      dateEl.textContent = `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
    }
  }

  function showAndroidHome() {
    const home = document.getElementById('android-home');
    if (!home || !isMobile()) return;
    home.style.display = '';
    if (window.gsap) gsap.fromTo(home, { opacity: 0 }, { opacity: 1, duration: 0.2 });
  }

  // ─── Desktop Icons ───
  function initDesktopIcons() {
    let selectedIcon = null;
    const icons = document.querySelectorAll('.desktop-icon');
    const desktop = document.getElementById('desktop');

    icons.forEach(icon => {
      icon.addEventListener('click', e => {
        e.stopPropagation();
        if (selectedIcon) selectedIcon.classList.remove('selected');
        icon.classList.add('selected');
        selectedIcon = icon;
      });
      icon.addEventListener('dblclick', e => {
        e.preventDefault();
        const app = icon.dataset.app;
        if (app && app !== 'recycle') openApp(app);
      });
    });

    desktop.addEventListener('click', e => {
      if (e.target === desktop || e.target.classList.contains('desktop-icons')) {
        if (selectedIcon) { selectedIcon.classList.remove('selected'); selectedIcon = null; }
      }
    });
  }

  // ─── Taskbar ───
  function initTaskbar() {
    document.querySelectorAll('.taskbar-pin').forEach(pin => {
      pin.addEventListener('click', () => {
        const app = pin.dataset.app;
        if (!app) return;
        const win = document.getElementById('app-' + app);
        if (!win) return;
        if (openApps.has(app)) {
          if (win.style.display === 'none' || win.classList.contains('minimized')) restoreApp(app);
          else if (focusedApp === app) minimizeApp(app);
          else focusApp(app);
        } else {
          openApp(app);
        }
      });
    });
  }

  // ─── Window Management ───
  function initAllWindows() {
    document.querySelectorAll('.app-window').forEach(win => {
      const appId = win.id.replace('app-', '');
      win.querySelectorAll('.win-minimize').forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); minimizeApp(appId); }));
      win.querySelectorAll('.win-maximize').forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); toggleMaximize(appId); }));
      win.querySelectorAll('.win-close').forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); closeApp(appId); }));
      win.addEventListener('mousedown', () => focusApp(appId));
      initDrag(win, appId);
    });
  }

  function openApp(appId) {
    const win = document.getElementById('app-' + appId);
    if (!win) return;
    if (openApps.has(appId)) { restoreApp(appId); return; }
    openApps.add(appId);

    if (isMobile()) {
      win.style.display = 'flex';
      win.classList.remove('minimized');
      const home = document.getElementById('android-home');
      if (home) home.style.display = 'none';
      if (window.gsap) gsap.fromTo(win, { y: '100%', opacity: 1, scale: 1 }, { y: '0%', opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out' });
    } else {
      const dw = parseInt(win.dataset.defaultWidth) || 800;
      const dh = parseInt(win.dataset.defaultHeight) || 600;
      const x = Math.max(20, (window.innerWidth - dw) / 2 + (openApps.size - 1) * 30);
      const y = Math.max(10, (window.innerHeight - 48 - dh) / 2 + (openApps.size - 1) * 20);
      win.style.left = x + 'px';
      win.style.top = y + 'px';
      win.style.width = dw + 'px';
      win.style.height = dh + 'px';
      win.style.display = 'flex';
      win.classList.remove('minimized');
      if (window.gsap) gsap.fromTo(win, { opacity: 0, scale: 0.92, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: 'power2.out' });
    }

    focusApp(appId);
    updateTaskbar(appId, true);
  }

  function closeApp(appId) {
    const win = document.getElementById('app-' + appId);
    if (!win) return;

    if (isMobile()) {
      if (window.gsap) {
        gsap.to(win, { y: '100%', duration: 0.25, ease: 'power2.in', onComplete: () => {
          win.style.display = 'none'; win.style.transform = '';
          win.classList.remove('maximized', 'focused');
          openApps.delete(appId);
          if (focusedApp === appId) focusedApp = null;
          updateTaskbar(appId, false);
          showAndroidHome();
        }});
      } else {
        win.style.display = 'none';
        win.classList.remove('maximized', 'focused');
        openApps.delete(appId);
        if (focusedApp === appId) focusedApp = null;
        updateTaskbar(appId, false);
        showAndroidHome();
      }
    } else {
      if (window.gsap) {
        gsap.to(win, { opacity: 0, scale: 0.95, duration: 0.15, ease: 'power2.in', onComplete: () => {
          win.style.display = 'none'; win.style.opacity = ''; win.style.transform = '';
          win.classList.remove('maximized', 'focused');
          openApps.delete(appId);
          if (focusedApp === appId) focusedApp = null;
          updateTaskbar(appId, false);
        }});
      } else {
        win.style.display = 'none';
        win.classList.remove('maximized', 'focused');
        openApps.delete(appId);
        if (focusedApp === appId) focusedApp = null;
        updateTaskbar(appId, false);
      }
    }
  }

  function minimizeApp(appId) {
    const win = document.getElementById('app-' + appId);
    if (!win) return;
    if (isMobile()) { closeApp(appId); return; }
    if (window.gsap) {
      gsap.to(win, { opacity: 0, scale: 0.7, y: 200, duration: 0.2, ease: 'power2.in', onComplete: () => {
        win.style.display = 'none'; win.style.opacity = ''; win.style.transform = '';
        win.classList.add('minimized');
        if (focusedApp === appId) focusedApp = null;
        updateTaskbarState(appId, 'running');
      }});
    } else {
      win.style.display = 'none'; win.classList.add('minimized');
      if (focusedApp === appId) focusedApp = null;
      updateTaskbarState(appId, 'running');
    }
  }

  function restoreApp(appId) {
    const win = document.getElementById('app-' + appId);
    if (!win) return;
    win.classList.remove('minimized');
    win.style.display = 'flex';
    if (isMobile()) {
      const home = document.getElementById('android-home');
      if (home) home.style.display = 'none';
      if (window.gsap) gsap.fromTo(win, { y: '100%', opacity: 1, scale: 1 }, { y: '0%', opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out' });
    } else {
      if (window.gsap) gsap.fromTo(win, { opacity: 0, scale: 0.85, y: 60 }, { opacity: 1, scale: 1, y: 0, duration: 0.2, ease: 'power2.out' });
    }
    focusApp(appId);
  }

  function focusApp(appId) {
    document.querySelectorAll('.app-window').forEach(w => w.classList.remove('focused'));
    const win = document.getElementById('app-' + appId);
    if (!win) return;
    win.classList.add('focused');
    win.style.zIndex = ++zIndex;
    focusedApp = appId;
    updateTaskbarState(appId, 'active');
  }

  function toggleMaximize(appId) {
    if (isMobile()) return;
    const win = document.getElementById('app-' + appId);
    if (!win) return;
    if (win.classList.contains('maximized')) {
      win.classList.remove('maximized');
      win.style.top = win.dataset.prevTop || '40px';
      win.style.left = win.dataset.prevLeft || '40px';
      win.style.width = win.dataset.prevWidth || '';
      win.style.height = win.dataset.prevHeight || '';
    } else {
      win.dataset.prevTop = win.style.top;
      win.dataset.prevLeft = win.style.left;
      win.dataset.prevWidth = win.style.width;
      win.dataset.prevHeight = win.style.height;
      win.classList.add('maximized');
    }
    focusApp(appId);
  }

  function initDrag(win, appId) {
    const titlebar = win.querySelector('.win-titlebar');
    if (!titlebar) return;
    let dragging = false, ox = 0, oy = 0;
    titlebar.addEventListener('mousedown', e => {
      if (isMobile()) return;
      if (e.target.closest('.win-controls') || e.target.closest('.chrome-tabs-bar') || e.target.closest('.terminal-tabs-bar')) return;
      if (win.classList.contains('maximized')) return;
      dragging = true;
      ox = e.clientX - win.offsetLeft;
      oy = e.clientY - win.offsetTop;
      focusApp(appId);
      e.preventDefault();
    });
    document.addEventListener('mousemove', e => {
      if (!dragging) return;
      win.style.left = Math.max(-100, Math.min(window.innerWidth - 60, e.clientX - ox)) + 'px';
      win.style.top = Math.max(0, Math.min(window.innerHeight - 60, e.clientY - oy)) + 'px';
    });
    document.addEventListener('mouseup', () => { dragging = false; });
  }

  function updateTaskbar(appId, isOpen) {
    const pin = document.querySelector(`.taskbar-pin[data-app="${appId}"]`);
    if (!pin) return;
    if (isOpen) pin.classList.add('active');
    else pin.classList.remove('active', 'running');
  }

  function updateTaskbarState(appId, state) {
    document.querySelectorAll('.taskbar-pin').forEach(p => {
      if (p.dataset.app === appId) {
        p.classList.remove('active', 'running');
        if (state === 'active') p.classList.add('active');
        else if (state === 'running') p.classList.add('running');
      } else if (p.classList.contains('active') && openApps.has(p.dataset.app)) {
        p.classList.remove('active');
        p.classList.add('running');
      }
    });
  }

  // ================================================================
  // POWERPOINT — Slide navigation
  // ================================================================
  function initPowerPointSlides() {
    const thumbnails = document.querySelectorAll('.pp-thumb');
    const slides = document.querySelectorAll('.pp-slide');
    const counter = document.querySelector('.pp-current-slide');
    thumbnails.forEach(thumb => {
      thumb.addEventListener('click', () => {
        const n = thumb.dataset.slide;
        thumbnails.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
        slides.forEach(s => s.style.display = 'none');
        const target = document.getElementById('pp-slide-' + n);
        if (target) target.style.display = '';
        if (counter) counter.textContent = n;
      });
    });
  }

  // ================================================================
  // CLAUDE — Chat conversations
  // ================================================================
  function initClaudeChat() {
    const CONVERSATIONS = {
      'Tell me about your journey': [
        { role: 'user', text: "Tell me about Abdellah's developer journey." },
        { role: 'assistant', text: "Abdellah Oukim is a **full-stack & mobile developer** from Morocco who started coding in **2020** and quickly fell in love with PHP and the Laravel ecosystem.\n\nHis journey has been one of rapid, self-directed growth:\n\n**2020\u20132021** \u2014 Learned PHP, Laravel, and SQL from the ground up. Built his first production CRUD apps and discovered a real passion for database design.\n\n**2022** \u2014 Went freelance. Landed first clients and delivered 3+ full-stack applications. Added React to his toolkit and started building modern SPAs.\n\n**2023** \u2014 Expanded into **React Native** (mobile) and **Electron** (desktop). Built cross-platform apps shipped to both App Store and Play Store.\n\n**2024\u20132025** \u2014 Delivered complex projects: marketplace apps, real-time SaaS dashboards, multi-tenant CMS platforms, and a full point-of-sale system for a retail chain.\n\n**2026** \u2014 Actively open for new opportunities, with a portfolio spanning 20+ delivered projects.\n\nWhat stands out is his **pragmatic approach** \u2014 he believes a well-modelled database schema prevents more bugs than any frontend trick. He ships code that runs, scales, and ages well." },
      ],
      'Education background': [
        { role: 'user', text: "What's Abdellah's educational background?" },
        { role: 'assistant', text: "Abdellah is primarily **self-taught**, having built his skills through a combination of online platforms, documentation, and hands-on project work.\n\n### Formal Learning\n\n- Online courses from **Laracasts**, **Udemy**, **Coursera**, **Pluralsight**, and **Frontend Masters**\n- Key certifications include Laravel Mastery, React Complete Guide, SQL & Database Design, React Native, Electron Desktop Apps, and Advanced TypeScript\n\n### Learning Philosophy\n\nHe's a believer in learning by *building*. Every major skill he acquired came from solving a real problem for a real client, then deepening his understanding through structured courses.\n\n### Key Skill Areas Developed\n\n- **Backend:** PHP, Laravel, REST APIs, MySQL, PostgreSQL, Redis\n- **Frontend:** React, JavaScript, TypeScript, CSS/Tailwind\n- **Mobile:** React Native (iOS & Android)\n- **Desktop:** Electron\n- **DevOps:** Git, Docker, Linux server management\n\nHis approach is methodical: **specs \u2192 schema \u2192 api \u2192 ui \u2192 ship**. He designs the database first because he's learned that data modelling decisions compound \u2014 good ones save months of debugging." },
      ],
      'Career timeline': [
        { role: 'user', text: 'Can you give me a career timeline?' },
        { role: 'assistant', text: "Here's Abdellah's career timeline:\n\n| Year | Role | Highlights |\n|------|------|------------|\n| **2020** | Junior Developer | Started with PHP & Laravel, built first production apps |\n| **2021** | Self-taught Growth | Deep dive into React, frontend architecture, SQL optimization |\n| **2022** | Freelance Developer | First clients, 3+ full-stack apps delivered |\n| **2023** | Freelance (expanded) | Added React Native & Electron, shipped mobile apps |\n| **2024** | Senior Freelance | Marketplace apps, SaaS dashboards, multi-tenant CMS |\n| **2025** | Lead Developer | Desktop POS system for retail chain, complex offline-first architecture |\n| **2026** | Open for opportunities | 20+ projects delivered, looking for the next challenge |\n\n**Current Status:** Available for freelance & full-time positions\n\n**Response Time:** ~24h on weekdays" },
      ],
      'Skills deep dive': [
        { role: 'user', text: "What are Abdellah's strongest technical skills?" },
        { role: 'assistant', text: "Here's a breakdown of Abdellah's technical skills:\n\n### Backend (Primary Strength)\n\n- **PHP** \u2014 5+ years, expert level\n- **Laravel** \u2014 Framework of choice, deep knowledge of Eloquent, queues, events, middleware\n- **SQL** \u2014 MySQL & PostgreSQL, complex query optimization, schema design\n- **Redis** \u2014 Caching, session management, queue workers\n- **REST APIs** \u2014 Clean design, versioning, auth patterns\n\n### Frontend\n\n- **React** \u2014 Component architecture, hooks, state management\n- **JavaScript/TypeScript** \u2014 ES6+, growing TypeScript adoption\n- **CSS** \u2014 Tailwind CSS, CSS Modules, responsive design\n\n### Mobile\n\n- **React Native** \u2014 Published apps on App Store & Play Store\n- Cross-platform with native-feeling UX\n\n### Desktop\n\n- **Electron** \u2014 Offline-first POS systems, complex desktop apps\n\n### DevOps & Tools\n\n- Git, Docker, Linux server management, CI/CD pipelines\n\nHis unique strength is being truly **full-stack** \u2014 from database schema to mobile UI, he can build and ship the entire product solo." },
      ],
      'Certifications & courses': [
        { role: 'user', text: 'List his certifications and courses.' },
        { role: 'assistant', text: "Here are Abdellah's completed certifications and courses:\n\n| Course | Platform | Year |\n|--------|----------|------|\n| Laravel Mastery | Laracasts | 2021 |\n| React \u2014 The Complete Guide | Udemy | 2021 |\n| SQL & Database Design | Coursera | 2022 |\n| React Native in Practice | Udemy | 2023 |\n| Electron Desktop Apps | Pluralsight | 2023 |\n| Advanced TypeScript | Frontend Masters | 2024 |\n| System Design Fundamentals | educative.io | 2024 |\n\n### Continuous Learning\n\nAbdellah maintains an active learning habit, regularly exploring new patterns, tools, and architectural approaches. He follows the Laravel and React ecosystems closely, and stays current with best practices through documentation, conference talks, and open-source contributions." },
      ],
    };

    const messagesEl = document.getElementById('claude-messages');
    const chatItems = document.querySelectorAll('.claude-chat-item');

    function renderMarkdown(text) {
      let html = text.replace(/\n\n/g, '\n\n<PARA>\n\n');
      const lines = html.split('\n');
      let result = [], inTable = false, tableRows = [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line.startsWith('|') && line.endsWith('|')) {
          if (!inTable) { inTable = true; tableRows = []; }
          if (/^\|[\s\-:|]+\|$/.test(line)) continue;
          tableRows.push(line.split('|').slice(1, -1).map(c => c.trim()));
        } else {
          if (inTable) { result.push(buildTable(tableRows)); inTable = false; tableRows = []; }
          result.push(line);
        }
      }
      if (inTable) result.push(buildTable(tableRows));
      html = result.join('\n');
      html = html.replace(/^### (.+)$/gm, '<h4>$1</h4>');
      html = html.replace(/^## (.+)$/gm, '<h3>$1</h3>');
      html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
      html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
      html = html.replace(/((?:<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>');
      html = html.replace(/<PARA>/g, '</p><p>');
      html = html.replace(/\n/g, '<br>');
      html = html.replace(/<br><br>/g, '</p><p>');
      html = html.replace(/<br>(<h[2-4]>)/g, '$1');
      html = html.replace(/(<\/h[2-4]>)<br>/g, '$1');
      html = html.replace(/<br>(<ul>)/g, '$1');
      html = html.replace(/(<\/ul>)<br>/g, '$1');
      html = html.replace(/<br>(<table)/g, '$1');
      html = html.replace(/(<\/table>)<br>/g, '$1');
      html = html.replace(/<p><\/p>/g, '');
      return '<p>' + html + '</p>';
    }

    function buildTable(rows) {
      if (!rows.length) return '';
      let h = '<table><thead><tr>';
      rows[0].forEach(c => { h += '<th>' + c.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</th>'; });
      h += '</tr></thead><tbody>';
      for (let i = 1; i < rows.length; i++) {
        h += '<tr>';
        rows[i].forEach(c => { h += '<td>' + c.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</td>'; });
        h += '</tr>';
      }
      return h + '</tbody></table>';
    }

    function renderChat(name) {
      const convo = CONVERSATIONS[name];
      if (!convo || !messagesEl) return;
      messagesEl.innerHTML = '';
      convo.forEach(msg => {
        const w = document.createElement('div');
        w.className = 'claude-msg ' + msg.role;
        const hdr = document.createElement('div');
        hdr.className = 'claude-msg-header';
        hdr.innerHTML = msg.role === 'assistant'
          ? '<span class="claude-msg-icon"><i class="fa-solid fa-wand-magic-sparkles"></i></span> Claude'
          : 'You <span class="claude-msg-icon"><i class="fa-solid fa-user"></i></span>';
        const body = document.createElement('div');
        body.className = 'claude-msg-body';
        body.innerHTML = renderMarkdown(msg.text);
        w.appendChild(hdr);
        w.appendChild(body);
        messagesEl.appendChild(w);
      });
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    chatItems.forEach(item => {
      item.addEventListener('click', () => {
        chatItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        const name = item.textContent.trim();
        renderChat(name);
        // sync mobile nav
        document.querySelectorAll('.claude-mobile-nav-item').forEach(n => {
          n.classList.toggle('active', n.dataset.chat === name);
        });
      });
    });

    // Mobile nav buttons
    document.querySelectorAll('.claude-mobile-nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.chat;
        document.querySelectorAll('.claude-mobile-nav-item').forEach(n => n.classList.remove('active'));
        btn.classList.add('active');
        renderChat(name);
        // sync sidebar
        chatItems.forEach(i => {
          i.classList.toggle('active', i.textContent.trim() === name);
        });
      });
    });

    renderChat('Tell me about your journey');
  }

  // ================================================================
  // CHROME — Project pages (Font Awesome icons)
  // ================================================================
  function initChromeProjects() {
    const PROJECTS = {
      atlas: {
        url: 'https://atlas-pos.abdellah.dev',
        name: 'Atlas POS',
        badge: 'Desktop App',
        badgeColor: '#2563eb',
        badgeIcon: '<i class="fa-solid fa-desktop"></i>',
        desc: 'Multi-store point-of-sale desktop client with offline-first sync, barcode flow and a reporting console. Built for a regional retail chain across 12 stores.',
        tech: ['Electron', 'React', 'Laravel API', 'SQL', 'IndexedDB'],
        year: '2025',
        features: [
          { icon: '<i class="fa-solid fa-cloud-arrow-down"></i>', title: 'Offline-First', desc: 'Full functionality without internet. Syncs when connection restores with conflict resolution.' },
          { icon: '<i class="fa-solid fa-barcode"></i>', title: 'Barcode Scanner', desc: 'Hardware barcode integration with instant product lookup and cart management.' },
          { icon: '<i class="fa-solid fa-store"></i>', title: 'Multi-Store', desc: 'Centralized management across 12 stores with per-store inventory and reporting.' },
          { icon: '<i class="fa-solid fa-chart-column"></i>', title: 'Reporting Console', desc: 'Real-time sales analytics, inventory alerts, and exportable financial reports.' },
        ],
      },
      souk: {
        url: 'https://souk-mobile.abdellah.dev',
        name: 'Souk Mobile',
        badge: 'Mobile App',
        badgeColor: '#059669',
        badgeIcon: '<i class="fa-solid fa-mobile-screen-button"></i>',
        desc: 'Cross-platform marketplace app \u2014 vendor onboarding, in-app chat, push notifications, payment integration. Native-feeling on both stores. 10k+ downloads in first quarter.',
        tech: ['React Native', 'Laravel', 'MySQL', 'Pusher', 'Stripe'],
        year: '2024',
        features: [
          { icon: '<i class="fa-solid fa-user-plus"></i>', title: 'Vendor Onboarding', desc: 'Guided setup flow with identity verification and store customization.' },
          { icon: '<i class="fa-solid fa-comments"></i>', title: 'Real-time Chat', desc: 'In-app messaging between buyers and sellers with push notifications.' },
          { icon: '<i class="fa-solid fa-credit-card"></i>', title: 'Payment Integration', desc: 'Secure checkout with Stripe, supporting multiple payment methods.' },
          { icon: '<i class="fa-solid fa-bolt"></i>', title: 'Native Performance', desc: 'Optimized for 60fps with lazy loading and virtualized lists.' },
        ],
      },
      beacon: {
        url: 'https://beacon-admin.abdellah.dev',
        name: 'Beacon Admin',
        badge: 'SaaS Dashboard',
        badgeColor: '#7c3aed',
        badgeIcon: '<i class="fa-solid fa-gauge-high"></i>',
        desc: 'Real-time analytics and ops dashboard for a logistics platform. Sub-second updates, role-based access, audit trail, exportable reports. Used by 200+ operators daily.',
        tech: ['Laravel', 'React', 'WebSockets', 'PostgreSQL', 'Redis'],
        year: '2024',
        features: [
          { icon: '<i class="fa-solid fa-tower-broadcast"></i>', title: 'Real-time Updates', desc: 'Sub-second data refresh via WebSockets for live fleet tracking.' },
          { icon: '<i class="fa-solid fa-shield-halved"></i>', title: 'Role-Based Access', desc: 'Granular permissions system with team management and audit logging.' },
          { icon: '<i class="fa-solid fa-chart-pie"></i>', title: 'Advanced Analytics', desc: 'Custom date ranges, comparative analysis, and predictive trends.' },
          { icon: '<i class="fa-solid fa-file-export"></i>', title: 'Export Suite', desc: 'Generate PDF/Excel reports with scheduled email delivery.' },
        ],
      },
      mira: {
        url: 'https://mira-cms.abdellah.dev',
        name: 'Mira CMS',
        badge: 'Headless CMS',
        badgeColor: '#ea580c',
        badgeIcon: '<i class="fa-solid fa-newspaper"></i>',
        desc: 'Multi-tenant headless CMS with structured content, role-based workflows and a React-based editor. Powers approximately 30 client websites with zero downtime.',
        tech: ['PHP', 'Laravel', 'React', 'Redis', 'S3'],
        year: '2023',
        features: [
          { icon: '<i class="fa-solid fa-building"></i>', title: 'Multi-Tenant', desc: 'Single codebase serving ~30 client sites with complete data isolation.' },
          { icon: '<i class="fa-solid fa-layer-group"></i>', title: 'Structured Content', desc: 'Flexible schema builder with relations, validation, and content versioning.' },
          { icon: '<i class="fa-solid fa-pen-to-square"></i>', title: 'React Editor', desc: 'WYSIWYG and structured editing modes with live preview and media management.' },
          { icon: '<i class="fa-solid fa-gears"></i>', title: 'Workflow Engine', desc: 'Custom approval chains with role-based publishing permissions.' },
        ],
      },
    };

    const viewport = document.getElementById('chrome-viewport');
    const tabs = document.querySelectorAll('.chrome-tab');
    const bookmarks = document.querySelectorAll('.chrome-bm');
    const urlEl = document.getElementById('chrome-url');

    function renderProject(id) {
      const p = PROJECTS[id];
      if (!p || !viewport) return;
      viewport.innerHTML = `
        <div class="project-page active">
          <div class="project-hero">
            <span class="project-badge" style="background:${p.badgeColor};">${p.badgeIcon} ${p.badge} &middot; ${p.year}</span>
            <h1>${p.name}</h1>
            <p class="project-desc">${p.desc}</p>
            <div class="project-tech">${p.tech.map(t => '<span>' + t + '</span>').join('')}</div>
            <div class="project-features">
              ${p.features.map(f => `
                <div class="project-feature">
                  <h3><span style="font-size:16px;margin-right:8px;opacity:0.7;">${f.icon}</span>${f.title}</h3>
                  <p>${f.desc}</p>
                </div>`).join('')}
            </div>
            <div class="project-links">
              <a class="project-link primary" href="#"><i class="fa-solid fa-arrow-up-right-from-square"></i> View Project</a>
              <a class="project-link secondary" href="#"><i class="fa-brands fa-github"></i> Source Code</a>
            </div>
          </div>
        </div>`;
      if (urlEl) urlEl.textContent = p.url;
      if (window.gsap) gsap.from(viewport.querySelector('.project-page'), { opacity: 0, y: 15, duration: 0.25, ease: 'power2.out' });
    }

    function switchTab(pid) {
      tabs.forEach(t => t.classList.remove('active'));
      const target = document.querySelector('.chrome-tab[data-project="' + pid + '"]');
      if (target) target.classList.add('active');
      renderProject(pid);
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', e => {
        if (e.target.classList.contains('chrome-tab-close')) return;
        switchTab(tab.dataset.project);
      });
    });
    bookmarks.forEach(bm => bm.addEventListener('click', () => switchTab(bm.dataset.project)));
    renderProject('atlas');
  }

  // ================================================================
  // TERMINAL — Contact
  // ================================================================
  function initTerminal() {
    const body = document.getElementById('term-body');
    if (!body) return;
    const lines = [
      { type: 'output', text: 'Windows PowerShell' },
      { type: 'output', text: 'Copyright (C) Microsoft Corporation. All rights reserved.' },
      { type: 'output', text: '' },
      { type: 'prompt', cmd: 'whoami' },
      { type: 'output', text: '<span class="term-success">abdellah-oukim</span> \u2014 Full-Stack & Mobile Developer' },
      { type: 'output', text: '' },
      { type: 'prompt', cmd: 'cat ./contact.json' },
      { type: 'output', text: '<span class="term-accent">{</span>' },
      { type: 'output', text: '  <span class="term-cmd">"email"</span>:    <span class="term-success">"hello@abdellah.dev"</span>,' },
      { type: 'output', text: '  <span class="term-cmd">"github"</span>:   <span class="term-success">"@abdellah-oukim"</span>,' },
      { type: 'output', text: '  <span class="term-cmd">"linkedin"</span>: <span class="term-success">"/in/abdellah-oukim"</span>,' },
      { type: 'output', text: '  <span class="term-cmd">"twitter"</span>:  <span class="term-success">"@abdellah_dev"</span>,' },
      { type: 'output', text: '  <span class="term-cmd">"telegram"</span>: <span class="term-success">"@aoukim"</span>' },
      { type: 'output', text: '<span class="term-accent">}</span>' },
      { type: 'output', text: '' },
      { type: 'prompt', cmd: 'cat ./availability.txt' },
      { type: 'output', text: '<span class="term-success">\u25cf</span> Currently <span class="term-accent">AVAILABLE</span> for:' },
      { type: 'output', text: '  \u2192 Freelance projects' },
      { type: 'output', text: '  \u2192 Full-time positions' },
      { type: 'output', text: '  \u2192 Contract work' },
      { type: 'output', text: '' },
      { type: 'prompt', cmd: 'echo $RESPONSE_TIME' },
      { type: 'output', text: '~24h on weekdays' },
      { type: 'output', text: '' },
      { type: 'prompt', cmd: "cat ./stack.json | jq '.[]'" },
      { type: 'output', text: '<span class="term-success">"PHP"</span>  <span class="term-success">"Laravel"</span>  <span class="term-success">"React"</span>  <span class="term-success">"React Native"</span>  <span class="term-success">"Electron"</span>  <span class="term-success">"SQL"</span>' },
      { type: 'output', text: '' },
      { type: 'prompt', cmd: "echo \"Let's build something great together!\"" },
      { type: 'output', text: "<span class=\"term-accent\">Let's build something great together!</span>" },
      { type: 'output', text: '' },
      { type: 'prompt', cmd: '' },
    ];
    let html = '';
    lines.forEach(l => {
      if (l.type === 'prompt') {
        html += '<div class="term-line"><span class="term-prompt">PS C:\\Users\\abdellah&gt; </span><span class="term-cmd">' + l.cmd + '</span>' + (l.cmd === '' ? '<span class="term-cursor"></span>' : '') + '</div>';
      } else {
        html += '<div class="term-line"><span class="term-output">' + l.text + '</span></div>';
      }
    });
    body.innerHTML = html;
  }

  // ─── Start ───
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
