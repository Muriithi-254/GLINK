(() => {
  'use strict';

  const INQUIRY_CONSTRAINTS = {
    NAME_MIN: 2,
    NAME_MAX: 100,
    PHONE_MIN: 9,
    PHONE_MAX: 20,
    PHONE_REGEX: /^(\+?[0-9]{9,15}|0[0-9]{8,10})$/,
    MESSAGE_MIN: 5,
    MESSAGE_MAX: 2000,
    NOTES_MAX: 1000,
    TOPICS: [
      'Hotspot Access',
      'Home PPPoE Setup',
      'Coverage Inquiry',
      'Technical Support',
      'Visit Shop',
      'Other',
    ],
  };

  const HERO_SLIDES = [
    {
      id: 'web-graphics',
      src: '/assets/aistudio/Web_Design_8fb8ed49.png',
      alt: 'Elevate Your Brand with us — G-LINK Web & Graphics Design',
      title: 'Web & Graphics Design',
      description: 'Elevate your brand with custom websites and creative visual design.',
    },
    {
      id: 'repair-accessories',
      src: '/assets/aistudio/Repair_e65828d6.png',
      alt: 'Computer Repair Services & Accessories — Expert Repairs, Quality Accessories, Reliable Support',
      title: 'Computer Repair & Accessories',
      description: 'Expert hardware repairs, quality accessories, and reliable support.',
    },
  ];

  const GALLERY_SLIDES = [
    {
      id: 'web-design',
      title: 'Web Design',
      subtitle: 'Custom Websites & Digital Presence',
      description:
        'Modern, responsive, and fast-loading websites crafted for businesses, shops, and creators looking to grow online.',
      imageSrc: '/assets/images/service_web_design_1795658152438.jpg',
      imageAlt: 'Modern web design workstation displaying a responsive website layout and code',
    },
    {
      id: 'computer-sales',
      title: 'Computer Sales',
      subtitle: 'Laptops, Desktops & Accessories',
      description:
        'Quality laptops, desktop systems, networking gear, and reliable hardware sourced for work, study, and home setups.',
      imageSrc: '/assets/images/service_computer_sales_1795658152769.jpg',
      imageAlt: 'Showroom display of laptops, desktop computers, and networking hardware',
    },
    {
      id: 'computer-repair',
      title: 'Computer Repair',
      subtitle: 'Diagnostics, Upgrades & Servicing',
      description:
        'Fast hardware repairs, SSD and RAM upgrades, OS installation, and expert troubleshooting to keep your devices running smoothly.',
      imageSrc: '/assets/images/service_computer_repair_1795658153742.jpg',
      imageAlt: 'Computer technician repairing and diagnosing an open laptop motherboard',
    },
  ];

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function createSvgIcon(paths, sizeClass = 'icon-16') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', sizeClass);
    for (const def of paths) {
      const node = document.createElementNS(SVG_NS, def.tag);
      for (const [k, v] of Object.entries(def.attrs)) {
        node.setAttribute(k, v);
      }
      svg.appendChild(node);
    }
    return svg;
  }

  function serviceIconNode(id) {
    if (id === 'web-design') {
      return createSvgIcon(
        [
          { tag: 'circle', attrs: { cx: '12', cy: '12', r: '10' } },
          { tag: 'path', attrs: { d: 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20' } },
          { tag: 'path', attrs: { d: 'M2 12h20' } },
        ],
        'icon-14',
      );
    }
    if (id === 'computer-sales') {
      return createSvgIcon(
        [
          { tag: 'rect', attrs: { width: '20', height: '14', x: '2', y: '3', rx: '2' } },
          { tag: 'line', attrs: { x1: '8', x2: '16', y1: '21', y2: '21' } },
          { tag: 'line', attrs: { x1: '12', x2: '12', y1: '17', y2: '21' } },
        ],
        'icon-14',
      );
    }
    return createSvgIcon(
      [
        {
          tag: 'path',
          attrs: {
            d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
          },
        },
      ],
      'icon-14',
    );
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // ---------------------------------------------------------------------------
  // Global Visual Fallbacks & Footer Year
  // ---------------------------------------------------------------------------
  function initFallbacksAndYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    const bgImg = document.getElementById('site-bg-img');
    const bgFallback = document.getElementById('site-bg-fallback');
    if (bgImg && bgFallback) {
      bgImg.addEventListener('error', () => {
        bgImg.hidden = true;
        bgFallback.hidden = false;
      });
    }

    document.querySelectorAll('img[data-fallback-text]').forEach((img) => {
      img.addEventListener('error', () => {
        const span = el('span', 'logo-fallback-text', img.dataset.fallbackText || 'G-LINK');
        img.replaceWith(span);
      });
    });

    document.querySelectorAll('img[data-avatar-initial]').forEach((img) => {
      img.addEventListener('error', () => {
        const badge = el('div', 'review-avatar-fallback', img.dataset.avatarInitial || 'G');
        img.replaceWith(badge);
      });
    });
  }

  // ---------------------------------------------------------------------------
  // Scroll Reveal Animations (IntersectionObserver)
  // ---------------------------------------------------------------------------
  function initReveals() {
    const elements = Array.from(document.querySelectorAll('.reveal:not(.reveal-immediate)'));
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || typeof IntersectionObserver !== 'function') {
      elements.forEach((node) => node.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 },
    );

    elements.forEach((node) => observer.observe(node));
  }

  // ---------------------------------------------------------------------------
  // Mobile Navigation Drawer
  // ---------------------------------------------------------------------------
  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-menu-drawer');
    const openIcon = document.getElementById('icon-menu-open');
    const closeIcon = document.getElementById('icon-menu-close');
    if (!toggleBtn || !drawer) return;

    let isOpen = false;

    function setOpen(next) {
      isOpen = next;
      drawer.hidden = !isOpen;
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation menu' : 'Open navigation menu',
      );
      if (openIcon) openIcon.hidden = isOpen;
      if (closeIcon) closeIcon.hidden = !isOpen;
    }

    toggleBtn.addEventListener('click', () => setOpen(!isOpen));

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) setOpen(false);
    });
  }

  // ---------------------------------------------------------------------------
  // Hero "Your IT Solutions Hub" Carousel
  // ---------------------------------------------------------------------------
  function initHeroCarousel() {
    const container = document.getElementById('hero-carousel');
    const counter = document.getElementById('hero-slide-counter');
    const prevBtn = document.getElementById('hero-prev-btn');
    const nextBtn = document.getElementById('hero-next-btn');
    const link = document.getElementById('hero-slide-link');
    const img = document.getElementById('hero-slide-img');
    const fallback = document.getElementById('hero-slide-fallback');
    const fallbackTitle = document.getElementById('hero-slide-fallback-title');
    const captionTitle = document.getElementById('hero-caption-title');
    const captionDesc = document.getElementById('hero-caption-desc');
    const tabBtns = Array.from(document.querySelectorAll('#hero-slide-tabs .hero-tab-btn'));

    if (!container || !img || !link) return;

    let activeIndex = 0;
    let isPaused = false;
    const failedSlides = {};

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    img.addEventListener('error', () => {
      const current = HERO_SLIDES[activeIndex];
      if (current) failedSlides[current.id] = true;
      renderSlide();
    });

    function renderSlide() {
      const slide = HERO_SLIDES[activeIndex];
      if (counter) counter.textContent = `${activeIndex + 1} / ${HERO_SLIDES.length}`;
      link.setAttribute('aria-label', `Explore ${slide.title} in section 4`);
      if (captionTitle) captionTitle.textContent = slide.title;
      if (captionDesc) captionDesc.textContent = slide.description;

      if (failedSlides[slide.id]) {
        img.hidden = true;
        if (fallback) fallback.hidden = false;
        if (fallbackTitle) fallbackTitle.textContent = slide.title;
      } else {
        if (fallback) fallback.hidden = true;
        img.hidden = false;
        img.classList.add('is-swapping');
        img.src = slide.src;
        img.alt = slide.alt;
        window.requestAnimationFrame(() => {
          window.setTimeout(() => img.classList.remove('is-swapping'), 40);
        });
      }

      tabBtns.forEach((btn, idx) => {
        const active = idx === activeIndex;
        btn.classList.toggle('is-active', active);
        if (active) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
    }

    function goTo(index) {
      activeIndex = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
      renderSlide();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(activeIndex + 1));

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.slideIndex);
        if (!Number.isNaN(idx)) goTo(idx);
      });
    });

    container.addEventListener('mouseenter', () => {
      isPaused = true;
    });
    container.addEventListener('mouseleave', () => {
      isPaused = false;
    });
    container.addEventListener('focusin', () => {
      isPaused = true;
    });
    container.addEventListener('focusout', () => {
      isPaused = false;
    });

    if (!reduceMotion) {
      window.setInterval(() => {
        if (!isPaused) goTo(activeIndex + 1);
      }, 5000);
    }

    renderSlide();
  }

  // ---------------------------------------------------------------------------
  // Section 01: Plan Filter Tabs
  // ---------------------------------------------------------------------------
  function initPricingFilter() {
    const tabList = document.getElementById('plan-tablist');
    const grid = document.getElementById('plans-grid');
    if (!tabList || !grid) return;

    const tabs = Array.from(tabList.querySelectorAll('.plan-tab-btn'));
    const cards = Array.from(grid.querySelectorAll('.plan-card'));

    function applyFilter(filter) {
      let visibleCount = 0;
      cards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.hidden = !show;
        if (show) {
          visibleCount += 1;
          card.classList.add('is-visible');
        }
      });

      grid.classList.remove('cols-1', 'cols-2', 'cols-3');
      if (visibleCount === 1) grid.classList.add('cols-1');
      else if (visibleCount === 2) grid.classList.add('cols-2');
      else grid.classList.add('cols-3');

      tabs.forEach((tab) => {
        const active = tab.dataset.planFilter === filter;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        applyFilter(tab.dataset.planFilter || 'all');
      });
    });
  }

  // ---------------------------------------------------------------------------
  // Section 04: Services Gallery Carousel
  // ---------------------------------------------------------------------------
  function initGalleryCarousel() {
    const prevBtn = document.getElementById('gallery-prev-btn');
    const nextBtn = document.getElementById('gallery-next-btn');
    const counter = document.getElementById('gallery-counter');
    const mainImg = document.getElementById('gallery-main-img');
    const fallback = document.getElementById('gallery-main-fallback');
    const fallbackTitle = document.getElementById('gallery-fallback-title');
    const iconSlot = document.getElementById('gallery-service-icon');
    const subtitleEl = document.getElementById('gallery-subtitle');
    const titleEl = document.getElementById('gallery-title');
    const descEl = document.getElementById('gallery-desc');
    const thumbBtns = Array.from(document.querySelectorAll('#gallery-thumbs .gallery-thumb-btn'));

    if (!mainImg) return;

    let activeIndex = 0;
    const failedImages = {};

    mainImg.addEventListener('error', () => {
      const current = GALLERY_SLIDES[activeIndex];
      if (current) failedImages[current.id] = true;
      renderGallery();
    });

    function renderGallery() {
      const slide = GALLERY_SLIDES[activeIndex];
      if (counter) counter.textContent = `${activeIndex + 1} / ${GALLERY_SLIDES.length}`;
      if (subtitleEl) subtitleEl.textContent = slide.subtitle;
      if (titleEl) titleEl.textContent = slide.title;
      if (descEl) descEl.textContent = slide.description;

      if (iconSlot) {
        iconSlot.replaceChildren(serviceIconNode(slide.id));
      }

      if (failedImages[slide.id]) {
        mainImg.hidden = true;
        if (fallback) fallback.hidden = false;
        if (fallbackTitle) fallbackTitle.textContent = slide.title;
      } else {
        if (fallback) fallback.hidden = true;
        mainImg.hidden = false;
        mainImg.classList.add('is-swapping');
        mainImg.src = slide.imageSrc;
        mainImg.alt = slide.imageAlt;
        window.requestAnimationFrame(() => {
          window.setTimeout(() => mainImg.classList.remove('is-swapping'), 40);
        });
      }

      thumbBtns.forEach((btn, idx) => {
        const active = idx === activeIndex;
        btn.classList.toggle('is-active', active);
        if (active) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
    }

    function goTo(index) {
      activeIndex = (index + GALLERY_SLIDES.length) % GALLERY_SLIDES.length;
      renderGallery();
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(activeIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(activeIndex + 1));

    thumbBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.galleryIndex);
        if (!Number.isNaN(idx)) goTo(idx);
      });
    });

    renderGallery();
  }

  // ---------------------------------------------------------------------------
  // Section 06: Support Inquiry Form
  // ---------------------------------------------------------------------------
  function initSupportForm() {
    const form = document.getElementById('support-form');
    const successBox = document.getElementById('support-success');
    const nameInput = document.getElementById('support-name');
    const phoneInput = document.getElementById('support-phone');
    const topicSelect = document.getElementById('support-topic');
    const msgInput = document.getElementById('support-message');
    const errorEl = document.getElementById('support-error');
    const submitBtn = document.getElementById('support-submit-btn');
    const resetBtn = document.getElementById('support-reset-btn');
    const successName = document.getElementById('success-name');
    const successPhone = document.getElementById('success-phone');
    const successTopic = document.getElementById('success-topic');

    if (!form || !successBox || !nameInput || !phoneInput || !topicSelect || !msgInput) return;

    function showError(msg) {
      if (!errorEl) return;
      errorEl.textContent = msg;
      errorEl.hidden = !msg;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      showError('');

      const trimmedName = nameInput.value.trim().slice(0, INQUIRY_CONSTRAINTS.NAME_MAX);
      const cleanedPhone = phoneInput.value
        .replace(/[\s-]/g, '')
        .slice(0, INQUIRY_CONSTRAINTS.PHONE_MAX);
      const topic = topicSelect.value;
      const trimmedMessage = msgInput.value.trim().slice(0, INQUIRY_CONSTRAINTS.MESSAGE_MAX);

      if (trimmedName.length < INQUIRY_CONSTRAINTS.NAME_MIN) {
        showError('Please enter your full name.');
        return;
      }
      if (
        cleanedPhone.length < INQUIRY_CONSTRAINTS.PHONE_MIN ||
        !INQUIRY_CONSTRAINTS.PHONE_REGEX.test(cleanedPhone)
      ) {
        showError('Please enter a valid phone number (e.g. 0712 345 678).');
        return;
      }
      if (trimmedMessage.length < INQUIRY_CONSTRAINTS.MESSAGE_MIN) {
        showError('Please briefly describe how our team can help you.');
        return;
      }
      if (!INQUIRY_CONSTRAINTS.TOPICS.includes(topic)) {
        showError('Please select a valid support topic.');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Inquiry...';
      }

      try {
        const res = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: trimmedName,
            phone: cleanedPhone,
            topic,
            message: trimmedMessage,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showError(data.error || 'Unable to send your inquiry. Please try again.');
          return;
        }

        if (successName) successName.textContent = trimmedName;
        if (successPhone) successPhone.textContent = phoneInput.value.trim();
        if (successTopic) successTopic.textContent = topic;
        form.hidden = true;
        successBox.hidden = false;
      } catch {
        showError('Network error while sending your inquiry. Please try again.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Request Assistance';
        }
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        nameInput.value = '';
        phoneInput.value = '';
        msgInput.value = '';
        showError('');
        successBox.hidden = true;
        form.hidden = false;
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Admin Portal & Route Switching (/admin or #admin)
  // ---------------------------------------------------------------------------
  function initRoutingAndAdmin() {
    const siteView = document.getElementById('site-view');
    const adminView = document.getElementById('admin-view');
    const backBtn = document.getElementById('admin-back-btn');
    const headerActions = document.getElementById('admin-header-actions');
    const refreshBtn = document.getElementById('admin-refresh-btn');
    const lockBtn = document.getElementById('admin-lock-btn');

    const checkingCard = document.getElementById('admin-checking-card');
    const setupCard = document.getElementById('admin-setup-card');
    const loginCard = document.getElementById('admin-login-card');
    const dashboard = document.getElementById('admin-dashboard');

    const setupForm = document.getElementById('admin-setup-form');
    const setupPassword = document.getElementById('setup-password');
    const confirmPassword = document.getElementById('confirm-password');
    const setupError = document.getElementById('setup-error');
    const setupSubmitBtn = document.getElementById('setup-submit-btn');

    const loginForm = document.getElementById('admin-login-form');
    const loginPassword = document.getElementById('admin-password');
    const loginError = document.getElementById('login-error');
    const loginSubmitBtn = document.getElementById('login-submit-btn');

    const statTotal = document.getElementById('stat-total');
    const statNew = document.getElementById('stat-new');
    const statProgress = document.getElementById('stat-progress');
    const statResolved = document.getElementById('stat-resolved');

    const searchInput = document.getElementById('admin-search');
    const statusSelect = document.getElementById('admin-status-filter');
    const topicSelect = document.getElementById('admin-topic-filter');
    const apiErrorEl = document.getElementById('admin-api-error');
    const actionBannerEl = document.getElementById('admin-action-banner');

    const loadingEl = document.getElementById('admin-loading');
    const emptyEl = document.getElementById('admin-empty');
    const emptyDescEl = document.getElementById('admin-empty-desc');
    const workspaceEl = document.getElementById('admin-workspace');
    const listEl = document.getElementById('admin-list');
    const detailEl = document.getElementById('admin-detail');

    // Token held strictly in JS closure memory
    let adminToken = null;
    let checkingStatus = true;
    let needsSetup = false;
    let inquiries = [];
    let loadingInquiries = false;
    let selectedId = null;
    let notesDraft = '';
    let savingId = null;
    let confirmDeleteId = null;
    let pollTimer = null;

    function isAdminUrl() {
      return (
        window.location.hash === '#admin' ||
        window.location.pathname === '/admin' ||
        window.location.pathname === '/admin/'
      );
    }

    function formatWhatsAppUrl(phone) {
      const digits = String(phone || '').replace(/[^\d+]/g, '');
      if (digits.startsWith('+')) {
        return `https://wa.me/${digits.slice(1)}`;
      }
      if (digits.startsWith('0') && digits.length >= 9) {
        return `https://wa.me/254${digits.slice(1)}`;
      }
      return `https://wa.me/${digits}`;
    }

    function sanitizeTelHref(phone) {
      const cleaned = String(phone || '').replace(/[^\d+]/g, '');
      return cleaned ? `tel:${cleaned}` : '#';
    }

    function formatTimestamp(iso) {
      if (!iso) return 'Just now';
      try {
        return new Date(iso).toLocaleString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      } catch {
        return 'Just now';
      }
    }

    function createStatusBadge(status) {
      if (status === 'resolved') {
        const badge = el('span', 'status-badge status-badge-resolved');
        badge.appendChild(
          createSvgIcon(
            [
              { tag: 'circle', attrs: { cx: '12', cy: '12', r: '10' } },
              { tag: 'path', attrs: { d: 'm9 12 2 2 4-4' } },
            ],
            'icon-14',
          ),
        );
        badge.appendChild(document.createTextNode('Resolved'));
        return badge;
      }
      if (status === 'in_progress') {
        const badge = el('span', 'status-badge status-badge-progress');
        badge.appendChild(
          createSvgIcon(
            [
              { tag: 'circle', attrs: { cx: '12', cy: '12', r: '10' } },
              { tag: 'polyline', attrs: { points: '12 6 12 12 16 14' } },
            ],
            'icon-14',
          ),
        );
        badge.appendChild(document.createTextNode('In Progress'));
        return badge;
      }
      const badge = el('span', 'status-badge status-badge-new');
      badge.appendChild(
        createSvgIcon(
          [
            { tag: 'polyline', attrs: { points: '22 12 16 12 14 15 10 15 8 12 2 12' } },
            {
              tag: 'path',
              attrs: {
                d: 'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
              },
            },
          ],
          'icon-14',
        ),
      );
      badge.appendChild(document.createTextNode('New'));
      return badge;
    }

    function setApiError(msg) {
      if (!apiErrorEl) return;
      apiErrorEl.textContent = msg;
      apiErrorEl.hidden = !msg;
    }

    function setActionBanner(msg) {
      if (!actionBannerEl) return;
      actionBannerEl.textContent = msg;
      actionBannerEl.hidden = !msg;
    }

    function setAuthError(target, msg) {
      if (!target) return;
      target.textContent = msg;
      target.hidden = !msg;
    }

    function renderAdminScreen() {
      if (headerActions) headerActions.hidden = !adminToken;
      if (checkingCard) checkingCard.hidden = !checkingStatus;
      if (setupCard) setupCard.hidden = checkingStatus || Boolean(adminToken) || !needsSetup;
      if (loginCard) loginCard.hidden = checkingStatus || Boolean(adminToken) || needsSetup;
      if (dashboard) dashboard.hidden = checkingStatus || !adminToken;

      if (!adminToken) return;

      let newCount = 0;
      let progressCount = 0;
      let resolvedCount = 0;
      for (const item of inquiries) {
        if (item.status === 'resolved') resolvedCount += 1;
        else if (item.status === 'in_progress') progressCount += 1;
        else newCount += 1;
      }
      if (statTotal) statTotal.textContent = String(inquiries.length);
      if (statNew) statNew.textContent = String(newCount);
      if (statProgress) statProgress.textContent = String(progressCount);
      if (statResolved) statResolved.textContent = String(resolvedCount);

      const q = (searchInput?.value || '').trim().toLowerCase();
      const stFilter = statusSelect?.value || 'all';
      const tpFilter = topicSelect?.value || 'all';

      const filtered = inquiries.filter((item) => {
        if (stFilter !== 'all' && item.status !== stFilter) return false;
        if (tpFilter !== 'all' && item.topic !== tpFilter) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          item.topic.toLowerCase().includes(q) ||
          item.message.toLowerCase().includes(q) ||
          (item.adminNotes || '').toLowerCase().includes(q)
        );
      });

      if (loadingEl) loadingEl.hidden = !loadingInquiries;
      if (emptyEl) emptyEl.hidden = loadingInquiries || filtered.length > 0;
      if (workspaceEl) workspaceEl.hidden = loadingInquiries || filtered.length === 0;

      if (emptyDescEl) {
        emptyDescEl.textContent =
          inquiries.length === 0
            ? 'Customer messages submitted from the support form will appear here.'
            : 'Try clearing your search or changing the active filters.';
      }

      if (loadingInquiries || filtered.length === 0 || !listEl || !detailEl) {
        return;
      }

      let selected = filtered.find((item) => item.id === selectedId) || filtered[0];
      if (selected.id !== selectedId) {
        selectedId = selected.id;
        notesDraft = selected.adminNotes || '';
        confirmDeleteId = null;
      }

      // Render left list safely
      const listFrag = document.createDocumentFragment();
      for (const item of filtered) {
        const isSelected = item.id === selected.id;
        const btn = el('button', `admin-list-item${isSelected ? ' is-selected' : ''}`);
        btn.type = 'button';
        btn.addEventListener('click', () => {
          selectedId = item.id;
          notesDraft = item.adminNotes || '';
          confirmDeleteId = null;
          renderAdminScreen();
        });

        const top = el('div', 'admin-list-top');
        const info = el('div');
        info.style.minWidth = '0';
        info.appendChild(el('p', 'admin-list-name', item.name));
        info.appendChild(el('p', 'admin-list-phone', item.phone));
        top.appendChild(info);
        top.appendChild(createStatusBadge(item.status));

        const msgPreview = el('p', 'admin-list-msg', item.message);

        const meta = el('div', 'admin-list-meta');
        meta.appendChild(el('span', 'text-white-strong', item.topic));
        const tsSpan = el('span', null, formatTimestamp(item.createdAt));
        tsSpan.style.fontFamily = 'var(--font-mono)';
        meta.appendChild(tsSpan);

        btn.append(top, msgPreview, meta);
        listFrag.appendChild(btn);
      }
      listEl.replaceChildren(listFrag);

      // Render right detail panel safely
      const card = el('div', 'admin-detail-card');

      const head = el('div', 'admin-detail-head');
      const headLeft = el('div');
      const nameRow = el('div', 'admin-detail-name-row');
      nameRow.appendChild(el('h2', 'admin-detail-name', selected.name));
      nameRow.appendChild(createStatusBadge(selected.status));
      headLeft.appendChild(nameRow);

      const metaLine = el('p', 'admin-detail-meta');
      metaLine.appendChild(document.createTextNode('Topic: '));
      const topicSpan = el('span', null, selected.topic);
      topicSpan.style.fontWeight = '600';
      topicSpan.style.color = 'var(--brand-blue-light)';
      metaLine.appendChild(topicSpan);
      metaLine.appendChild(document.createTextNode(' · Submitted '));
      const dateSpan = el('span', null, formatTimestamp(selected.createdAt));
      dateSpan.style.fontFamily = 'var(--font-mono)';
      metaLine.appendChild(dateSpan);
      headLeft.appendChild(metaLine);

      const quickActions = el('div', 'admin-detail-actions');
      const phoneLink = el('a', 'admin-phone-link');
      phoneLink.href = sanitizeTelHref(selected.phone);
      phoneLink.appendChild(
        createSvgIcon(
          [
            {
              tag: 'path',
              attrs: {
                d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z',
              },
            },
          ],
          'icon-14',
        ),
      );
      phoneLink.appendChild(document.createTextNode(selected.phone));

      const waLink = el('a', 'admin-wa-link');
      waLink.href = formatWhatsAppUrl(selected.phone);
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';
      waLink.appendChild(
        createSvgIcon(
          [
            {
              tag: 'path',
              attrs: { d: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' },
            },
          ],
          'icon-14',
        ),
      );
      waLink.appendChild(document.createTextNode('Reply on WhatsApp'));

      quickActions.append(phoneLink, waLink);
      head.append(headLeft, quickActions);
      card.appendChild(head);

      // Message section
      const msgSec = el('div', 'admin-detail-section');
      msgSec.appendChild(el('h3', 'admin-section-label', 'Customer Message'));
      msgSec.appendChild(el('div', 'admin-message-box', selected.message));
      card.appendChild(msgSec);

      // Status section
      const statusSec = el('div', 'admin-detail-section');
      statusSec.appendChild(el('h3', 'admin-section-label', 'Update Status'));
      const statusBtnGroup = el('div', 'admin-status-buttons');
      for (const opt of [
        { value: 'new', label: 'New' },
        { value: 'in_progress', label: 'In Progress' },
        { value: 'resolved', label: 'Resolved' },
      ]) {
        const active = selected.status === opt.value;
        const sBtn = el('button', `admin-status-btn${active ? ' is-active' : ''}`, opt.label);
        sBtn.type = 'button';
        sBtn.disabled = savingId === selected.id || active;
        sBtn.addEventListener('click', () => updateInquiryStatus(selected.id, opt.value));
        statusBtnGroup.appendChild(sBtn);
      }
      statusSec.appendChild(statusBtnGroup);
      card.appendChild(statusSec);

      // Notes & Delete section
      const notesSec = el('div', 'admin-detail-section');
      const notesHead = el('div', 'admin-notes-head');
      const notesLabel = el('label', 'admin-section-label', 'Internal Follow-up Notes');
      notesLabel.setAttribute('for', 'admin-notes-input');
      const charCount = el(
        'span',
        'admin-notes-count',
        `${notesDraft.length}/${INQUIRY_CONSTRAINTS.NOTES_MAX}`,
      );
      notesHead.append(notesLabel, charCount);

      const notesArea = el('textarea', 'form-input');
      notesArea.id = 'admin-notes-input';
      notesArea.rows = 3;
      notesArea.maxLength = INQUIRY_CONSTRAINTS.NOTES_MAX;
      notesArea.placeholder =
        'Record technician dispatch, voucher issue, or follow-up outcome...';
      notesArea.value = notesDraft;
      notesArea.addEventListener('input', () => {
        notesDraft = notesArea.value;
        charCount.textContent = `${notesDraft.length}/${INQUIRY_CONSTRAINTS.NOTES_MAX}`;
      });

      const notesFooter = el('div', 'admin-notes-footer');
      const saveBtn = el('button', 'btn btn-primary');
      saveBtn.type = 'button';
      saveBtn.disabled = savingId === selected.id;
      saveBtn.appendChild(
        createSvgIcon(
          [
            {
              tag: 'path',
              attrs: {
                d: 'M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
              },
            },
            { tag: 'path', attrs: { d: 'M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7' } },
            { tag: 'path', attrs: { d: 'M7 3v4a1 1 0 0 0 1 1h7' } },
          ],
          'icon-14',
        ),
      );
      saveBtn.appendChild(document.createTextNode('Save Notes'));
      saveBtn.addEventListener('click', () => saveInquiryNotes(selected.id));
      notesFooter.appendChild(saveBtn);

      if (confirmDeleteId === selected.id) {
        const delWrap = el('div', 'admin-filter-group');
        const confirmBtn = el('button', 'admin-confirm-delete-btn', 'Confirm Delete');
        confirmBtn.type = 'button';
        confirmBtn.disabled = savingId === selected.id;
        confirmBtn.addEventListener('click', () => deleteInquiry(selected.id));
        const cancelBtn = el('button', 'admin-header-btn', 'Cancel');
        cancelBtn.type = 'button';
        cancelBtn.addEventListener('click', () => {
          confirmDeleteId = null;
          renderAdminScreen();
        });
        delWrap.append(confirmBtn, cancelBtn);
        notesFooter.appendChild(delWrap);
      } else {
        const delBtn = el('button', 'admin-delete-btn');
        delBtn.type = 'button';
        delBtn.appendChild(
          createSvgIcon(
            [
              { tag: 'path', attrs: { d: 'M3 6h18' } },
              { tag: 'path', attrs: { d: 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6' } },
              { tag: 'path', attrs: { d: 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2' } },
            ],
            'icon-14',
          ),
        );
        delBtn.appendChild(document.createTextNode('Delete Inquiry'));
        delBtn.addEventListener('click', () => {
          confirmDeleteId = selected.id;
          renderAdminScreen();
        });
        notesFooter.appendChild(delBtn);
      }

      notesSec.append(notesHead, notesArea, notesFooter);
      card.appendChild(notesSec);
      detailEl.replaceChildren(card);
    }

    async function checkAdminStatus() {
      checkingStatus = true;
      renderAdminScreen();
      try {
        const res = await fetch('/api/admin/status');
        const data = await res.json();
        needsSetup = Boolean(data.needsSetup);
      } catch {
        setAuthError(loginError, 'Unable to reach server. Please refresh.');
      } finally {
        checkingStatus = false;
        renderAdminScreen();
      }
    }

    async function fetchInquiries(silent = false) {
      if (!adminToken) return;
      if (!silent) {
        loadingInquiries = true;
        renderAdminScreen();
      }
      setApiError('');
      try {
        const res = await fetch('/api/admin/inquiries', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (res.status === 401) {
          stopPolling();
          adminToken = null;
          setAuthError(loginError, 'Session expired. Please enter your password again.');
          renderAdminScreen();
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          setApiError(data.error || 'Failed to load customer inquiries.');
          return;
        }
        inquiries = data.inquiries || [];
      } catch {
        setApiError('Network error loading inquiries.');
      } finally {
        loadingInquiries = false;
        renderAdminScreen();
      }
    }

    function startPolling() {
      stopPolling();
      pollTimer = window.setInterval(() => {
        if (adminToken && isAdminUrl()) {
          void fetchInquiries(true);
        }
      }, 15000);
    }

    function stopPolling() {
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
        pollTimer = null;
      }
    }

    async function updateInquiryStatus(id, nextStatus) {
      if (!adminToken) return;
      savingId = id;
      setActionBanner('');
      setApiError('');
      renderAdminScreen();
      try {
        const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        });
        if (res.status === 401) {
          stopPolling();
          adminToken = null;
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.inquiry) {
          setApiError(data.error || 'Unable to update status.');
          return;
        }
        inquiries = inquiries.map((item) => (item.id === id ? data.inquiry : item));
        setActionBanner(`Status updated to ${nextStatus.replace('_', ' ')}.`);
      } catch {
        setApiError('Network error updating status.');
      } finally {
        savingId = null;
        renderAdminScreen();
      }
    }

    async function saveInquiryNotes(id) {
      if (!adminToken) return;
      const trimmed = notesDraft.trim().slice(0, INQUIRY_CONSTRAINTS.NOTES_MAX);
      savingId = id;
      setActionBanner('');
      setApiError('');
      renderAdminScreen();
      try {
        const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ adminNotes: trimmed }),
        });
        if (res.status === 401) {
          stopPolling();
          adminToken = null;
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.inquiry) {
          setApiError(data.error || 'Unable to save notes.');
          return;
        }
        inquiries = inquiries.map((item) => (item.id === id ? data.inquiry : item));
        setActionBanner('Admin notes saved.');
      } catch {
        setApiError('Network error saving notes.');
      } finally {
        savingId = null;
        renderAdminScreen();
      }
    }

    async function deleteInquiry(id) {
      if (!adminToken) return;
      savingId = id;
      setActionBanner('');
      setApiError('');
      renderAdminScreen();
      try {
        const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (res.status === 401) {
          stopPolling();
          adminToken = null;
          return;
        }
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          setApiError(data.error || 'Unable to delete inquiry.');
          return;
        }
        inquiries = inquiries.filter((item) => item.id !== id);
        confirmDeleteId = null;
        setActionBanner('Inquiry removed.');
      } catch {
        setApiError('Network error deleting inquiry.');
      } finally {
        savingId = null;
        renderAdminScreen();
      }
    }

    if (setupForm) {
      setupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        setAuthError(setupError, '');
        const pwd = setupPassword?.value || '';
        const conf = confirmPassword?.value || '';
        if (pwd.length < 8) {
          setAuthError(setupError, 'Password must be at least 8 characters long.');
          return;
        }
        if (pwd !== conf) {
          setAuthError(setupError, 'Passwords do not match.');
          return;
        }
        if (setupSubmitBtn) {
          setupSubmitBtn.disabled = true;
          setupSubmitBtn.textContent = 'Securing Portal...';
        }
        try {
          const res = await fetch('/api/admin/setup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: pwd }),
          });
          const data = await res.json();
          if (!res.ok || !data.token) {
            setAuthError(setupError, data.error || 'Could not set admin password.');
            return;
          }
          needsSetup = false;
          if (setupPassword) setupPassword.value = '';
          if (confirmPassword) confirmPassword.value = '';
          adminToken = data.token;
          renderAdminScreen();
          await fetchInquiries();
          startPolling();
        } catch {
          setAuthError(setupError, 'Network error while setting up password.');
        } finally {
          if (setupSubmitBtn) {
            setupSubmitBtn.disabled = false;
            setupSubmitBtn.textContent = 'Set Password & Enter Portal';
          }
        }
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        setAuthError(loginError, '');
        const pwd = loginPassword?.value || '';
        if (!pwd) {
          setAuthError(loginError, 'Please enter your admin password.');
          return;
        }
        if (loginSubmitBtn) {
          loginSubmitBtn.disabled = true;
          loginSubmitBtn.textContent = 'Unlocking...';
        }
        try {
          const res = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: pwd }),
          });
          const data = await res.json();
          if (data.needsSetup) {
            needsSetup = true;
            setAuthError(loginError, '');
            renderAdminScreen();
            return;
          }
          if (!res.ok || !data.token) {
            setAuthError(loginError, data.error || 'Incorrect password.');
            return;
          }
          if (loginPassword) loginPassword.value = '';
          adminToken = data.token;
          renderAdminScreen();
          await fetchInquiries();
          startPolling();
        } catch {
          setAuthError(loginError, 'Network error while signing in.');
        } finally {
          if (loginSubmitBtn) {
            loginSubmitBtn.disabled = false;
            loginSubmitBtn.textContent = 'Unlock Admin Portal';
          }
        }
      });
    }

    document.querySelectorAll('.toggle-password-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.togglePassword;
        const targets =
          mode === 'setup'
            ? [setupPassword, confirmPassword]
            : [loginPassword];
        const first = targets[0];
        if (!first) return;
        const show = first.type === 'password';
        targets.forEach((input) => {
          if (input) input.type = show ? 'text' : 'password';
        });
        btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    });

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => void fetchInquiries());
    }

    if (lockBtn) {
      lockBtn.addEventListener('click', () => {
        stopPolling();
        adminToken = null;
        inquiries = [];
        if (loginPassword) loginPassword.value = '';
        setActionBanner('');
        renderAdminScreen();
      });
    }

    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (window.location.pathname.startsWith('/admin')) {
          window.history.pushState({}, '', '/');
        } else {
          window.location.hash = '';
        }
        syncRoute();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    [searchInput, statusSelect, topicSelect].forEach((ctrl) => {
      if (!ctrl) return;
      ctrl.addEventListener('input', () => renderAdminScreen());
      ctrl.addEventListener('change', () => renderAdminScreen());
    });

    function syncRoute() {
      const adminActive = isAdminUrl();
      if (siteView) siteView.hidden = adminActive;
      if (adminView) adminView.hidden = !adminActive;
      if (adminActive) {
        void checkAdminStatus();
      } else {
        stopPolling();
      }
    }

    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    syncRoute();
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    initFallbacksAndYear();
    initReveals();
    initMobileMenu();
    initHeroCarousel();
    initPricingFilter();
    initGalleryCarousel();
    initSupportForm();
    initRoutingAndAdmin();
  });
})();
