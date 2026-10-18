/* ==========================================================================
   Natures Treasure - Interactive Script & Logic
   Pure By Nature | Agarwood Management & Artisanal Pure Oud Oil
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initRoiCalculator();
  initShopFilters();
  initModals();
  initContactForm();
  initSmoothScroll();
  initRevealAnimations();
  initSiteAnimations();
  initStatCounters();
  initJourneyRoadmap();
  initFallingSkyAtmosphere();
});

/* Site-wide reveal animations using IntersectionObserver
   - Does NOT touch or modify the editorial/journey roadmap section
   - Applies subtle motion classes and staggers groups when appropriate
*/
function initSiteAnimations() {
  if (!('IntersectionObserver' in window)) return;

  const animatedGroups = new Set();

  // Candidate selectors to animate (avoid broad 'section' to prevent conflict
  // with existing hero/reveal logic; exclude anything inside .hero)
  const selectors = [
    '.process-card',
    '.product-card',
    '.metric-card',
    '.tech-feature-item',
    '.feathered-image-wrap',
    '.about-hero-copy',
    '.about-hero-card',
    '.message-card',
    '.vision-card',
    '.final-product-image',
    '.contact-form-container',
    '.contact-info-box',
    '.footer'
  ];

  const heroExclusionClasses = [
    'hero-image-wrapper',
    'hero-card-preview',
    'hero-content',
    'hero-badge',
    'hero-actions',
    'hero-stats',
    'hero-floating-glass',
    'hero-title',
    'hero-description'
  ];

  const candidates = Array.from(document.querySelectorAll(selectors.join(','))).filter(el => {
    // Skip anything inside the editorial roadmap section
    if (el.closest('#journeyRoadmapSection') || el.closest('.editorial-journey-section')) return false;
    // Skip hero section and hero preview/card elements to avoid conflicting reveal styles
    if (el.matches('.hero, .hero *')) return false;
    if (heroExclusionClasses.some(cls => el.classList.contains(cls))) return false;
    // Skip elements that already have reveal classes applied
    if (el.classList.contains('animate-in') || el.classList.contains('reveal')) return false;
    return true;
  });

  // Group candidates by their parent container to enable staggered reveals
  const groups = new Map();
  candidates.forEach(el => {
    const parent = el.parentElement || document.body;
    const key = parent; // use DOM node as key
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(el);
  });

  // Apply initial motion classes based on layout heuristics
  function chooseVariant(el) {
    // force-up for cards
    if (el.classList.contains('process-card') || el.classList.contains('product-card') || el.classList.contains('metric-card') || el.classList.contains('tech-feature-item')) return 'motion-fade-up';
    if (el.classList.contains('hero-image-wrapper') || el.classList.contains('final-product-image') || el.classList.contains('feathered-image-wrap')) return 'motion-scale';
    if (el.classList.contains('contact-form-container') || el.classList.contains('contact-info-box')) return 'motion-fade-up';

    // Determine center vs side
    const container = el.parentElement || document.body;
    try {
      const cRect = container.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      const eCenter = eRect.left + eRect.width / 2;
      const cCenter = cRect.left + cRect.width / 2;
      const rel = (eCenter - cCenter) / cRect.width;
      if (Math.abs(rel) < 0.15) return 'motion-fade-up';
      return rel < 0 ? 'motion-slide-left' : 'motion-slide-right';
    } catch (err) {
      return 'motion-fade-up';
    }
  }

  // Initialize classes and data-group
  let groupId = 0;
  groups.forEach((els, parent) => {
    const id = `mg-${groupId++}`;
    els.forEach((el, idx) => {
      el.dataset.motionGroup = id;
      const variant = chooseVariant(el);
      el.classList.add(variant, 'motion-hidden', 'motion-item');
      // set a small base delay for visual hierarchy (headlines before body will be handled elsewhere)
      const baseDelay = 0.06 * idx; // 60ms per item
      el.style.transitionDelay = `${baseDelay}s`;
    });
  });

  const io = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const gid = el.dataset.motionGroup;
      if (!gid) {
        el.classList.remove('motion-hidden');
        el.classList.add('animate-in');
        observer.unobserve(el);
        return;
      }

      // If group already animated, just reveal this element without stagger
      if (animatedGroups.has(gid)) {
        el.classList.remove('motion-hidden');
        el.classList.add('animate-in');
        observer.unobserve(el);
        return;
      }

      // Animate the whole group with stagger
      const groupEls = Array.from(document.querySelectorAll(`[data-motion-group="${gid}"]`));
      groupEls.forEach((gEl, i) => {
        // small stagger: 90ms
        gEl.style.transitionDelay = `${i * 0.09}s`;
        setTimeout(() => {
          gEl.classList.remove('motion-hidden');
          gEl.classList.add('animate-in');
        }, i * 90);
        observer.unobserve(gEl);
      });
      animatedGroups.add(gid);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

  // Observe all candidates
  candidates.forEach(el => io.observe(el));
}

function initStatCounters() {
  const counters = document.querySelectorAll('.stat-value');
  if (!counters.length) return;

  const duration = 2300;
  const start = performance.now();

  const formatNumber = value => value.toLocaleString('en-US');
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  const animate = now => {
    const elapsed = Math.min(now - start, duration);
    const progress = easeOut(elapsed / duration);

    counters.forEach(counter => {
      const target = Number(counter.dataset.target);
      const current = Math.round(target * progress);
      counter.textContent = formatNumber(current);
    });

    if (elapsed < duration) {
      window.requestAnimationFrame(animate);
    } else {
      counters.forEach(counter => {
        counter.textContent = formatNumber(Number(counter.dataset.target));
      });
    }
  };

  window.requestAnimationFrame(animate);
}

function initRevealAnimations() {
  const revealTargets = Array.from(document.querySelectorAll(
    '.about-hero-copy, .about-hero-card, .hero-content, .hero-image-wrapper, .story-card, .message-card, .vision-card, .about-cta, .hero-stats .stat-item, .highlight-box'
  ));

  if (revealTargets.length === 0) return;

  const revealElement = (element, delay = 0) => {
    setTimeout(() => element.classList.add('animate-in'), delay);
  };

  if (!('IntersectionObserver' in window)) {
    revealTargets.forEach((el, index) => revealElement(el, index * 80));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        revealElement(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
  });

  revealTargets.forEach(el => observer.observe(el));

  // Fallback for elements already in the visible viewport on page load
  window.requestAnimationFrame(() => {
    revealTargets.forEach((el, index) => {
      if (!el.classList.contains('animate-in')) {
        const rect = el.getBoundingClientRect();
        const isInView = rect.top < window.innerHeight && rect.bottom > 0;
        if (isInView) {
          revealElement(el, 120 + index * 60);
        }
      }
    });
  });
}

/* Navbar Scroll & Mobile Toggle */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  if (mobileToggle && navLinks) {
    mobileToggle.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        if (navLinks.classList.contains('active')) {
          icon.className = 'fas fa-times';
        } else {
          icon.className = 'fas fa-bars';
        }
      }
    });

    // Close mobile menu when link clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        const icon = mobileToggle.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';
      });
    });
  }
}

/* Interactive ROI & Tree Management Calculator */
function initRoiCalculator() {
  const treeSlider = document.getElementById('treeSlider');
  const treeValueDisplay = document.getElementById('treeValueDisplay');
  const yearSlider = document.getElementById('yearSlider');
  const yearValueDisplay = document.getElementById('yearValueDisplay');

  const estimatedValueDisplay = document.getElementById('estimatedValueDisplay');
  const estimatedYieldDisplay = document.getElementById('estimatedYieldDisplay');
  const co2OffsetDisplay = document.getElementById('co2OffsetDisplay');
  const annualReturnDisplay = document.getElementById('annualReturnDisplay');

  if (!treeSlider || !yearSlider) return;

  function calculateROI() {
    const trees = parseInt(treeSlider.value, 10) || 1;
    const years = parseInt(yearSlider.value, 10) || 1;

    treeValueDisplay.textContent = trees === 1 ? '1 Tree' : trees.toLocaleString() + ' Trees';
    yearValueDisplay.textContent = years === 1 ? '1 Year' : years + ' Years';

    // Investment & Return Math:
    // Initial investment per tree: LKR 2,000 (Plant: 1,500 + Labour: 500)
    // Inoculation: 1,000 holes * 3 grams = 3,000 grams resin per tree
    // Selling price: LKR 300 / gram -> Gross value per tree = LKR 900,000
    const initialInvestmentLKR = trees * 2000;
    const totalResinGrams = trees * 3000;
    const grossReturnLKR = trees * 900000;
    const totalCo2Kg = trees * 22 * years;
    const projectedRoiPercent = Math.round(((grossReturnLKR - initialInvestmentLKR) / initialInvestmentLKR) * 100);

    // Format & Render Outputs
    if (estimatedValueDisplay) {
      estimatedValueDisplay.textContent = 'LKR ' + grossReturnLKR.toLocaleString();
    }
    if (estimatedYieldDisplay) {
      estimatedYieldDisplay.textContent = (totalResinGrams / 1000).toLocaleString() + ' kg (' + totalResinGrams.toLocaleString() + ' g)';
    }
    if (co2OffsetDisplay) {
      co2OffsetDisplay.textContent = (totalCo2Kg / 1000).toFixed(1) + ' Tons';
    }
    if (annualReturnDisplay) {
      annualReturnDisplay.textContent = projectedRoiPercent.toLocaleString() + '%';
    }
  }

  treeSlider.addEventListener('input', calculateROI);
  yearSlider.addEventListener('input', calculateROI);

  // Initial Calculation
  calculateROI();
}

/* Shop Filters & Product Interaction */
function initShopFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      productCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

/* Modal Windows & Inquiries */
function initModals() {
  const modal = document.getElementById('inquiryModal');
  const modalClose = document.getElementById('modalClose');
  const modalTitle = document.getElementById('modalTitle');
  const modalBodyText = document.getElementById('modalBodyText');
  const orderButtons = document.querySelectorAll('.inquire-prod-btn, .open-inquiry-modal');

  orderButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const itemTitle = btn.getAttribute('data-title') || 'Agarwood Tree & Oud Inquiry';
      const itemPrice = btn.getAttribute('data-price');

      if (modalTitle) {
        modalTitle.textContent = itemTitle;
      }
      if (modalBodyText) {
        modalBodyText.textContent = itemPrice
          ? `Inquire about purchasing ${itemTitle} (${itemPrice}) directly from our master distillery.`
          : `Connect with our plantation specialists to discuss your custom Agarwood tree package.`;
      }

      if (modal) modal.classList.add('active');
    });
  });

  if (modalClose && modal) {
    modalClose.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  }

  // Modal Form Submission -> WhatsApp
  const modalForm = document.getElementById('modalForm');
  if (modalForm) {
    modalForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('m_name')?.value || '';
      const contact = document.getElementById('m_email')?.value || '';
      const notes = document.getElementById('m_notes')?.value || '';
      const title = modalTitle?.textContent || 'Plantation & Oud Inquiry';

      let msg = `Inquiry: ${title}\n\n`;
      if (name) msg += `Name: ${name}\n`;
      if (contact) msg += `Email/Phone: ${contact}\n`;
      if (notes) msg += `Message: ${notes}\n`;

      sendToWhatsApp(msg);
      if (modal) modal.classList.remove('active');
      showToast('Opening WhatsApp with your inquiry...');
      modalForm.reset();
    });
  }
}

/* Contact & Plantation Form Submission -> WhatsApp */
function initContactForm() {
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('c_name')?.value || '';
      const email = document.getElementById('c_email')?.value || '';
      const phone = document.getElementById('c_phone')?.value || '';
      const interestSelect = document.getElementById('c_interest');
      const interestText = interestSelect ? interestSelect.options[interestSelect.selectedIndex].text : '';
      const message = document.getElementById('c_msg')?.value || '';

      let msg = `Contact Form Submission\n\n`;
      if (name) msg += `Name: ${name}\n`;
      if (email) msg += `Email: ${email}\n`;
      if (phone) msg += `Phone: ${phone}\n`;
      if (interestText) msg += `Interest: ${interestText}\n`;
      if (message) msg += `Message: ${message}\n`;

      sendToWhatsApp(msg);
      showToast('Opening WhatsApp with your message...');
      contactForm.reset();
    });
  }
}

/* WhatsApp Helper Function */
function sendToWhatsApp(message) {
  const whatsappNumber = '94775676444';
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}

/* Smooth Scrolling */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerOffset = 90;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* Toast Notifications */
function showToast(message) {
  let toastContainer = document.querySelector('.toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fas fa-check-circle" style="color: var(--accent-gold-light); font-size: 1.3rem;"></i> <span>${message}</span>`;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('show');
  }, 100);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 4000);
}

/* ==========================================================================
   JOURNEY OF AGARWOOD - EDITORIAL FOLLOW-THROUGH LINE
   ========================================================================== */
function initJourneyRoadmap() {
  const roadmapSection = document.getElementById('journeyRoadmapSection');
  if (!roadmapSection) return;
  const path = document.getElementById('roadmapSvgLine') || document.getElementById('roadmapSvgLineAg');
  if (!path) return;

  const pathLength = path.getTotalLength();
  path.style.strokeDasharray = pathLength;
  path.style.strokeDashoffset = pathLength;

  function updateFollowThroughLineOnScroll() {
    const rect = roadmapSection.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const totalHeight = rect.height;

    // Map scroll so the follow-through line begins drawing near top of section and completes at bottom
    const currentScroll = windowHeight * 0.75 - rect.top;
    let progress = currentScroll / totalHeight;
    progress = Math.max(0, Math.min(1, progress));

    const currentDrawnLength = pathLength * progress;
    path.style.strokeDashoffset = pathLength - currentDrawnLength;
  }

  window.addEventListener('scroll', updateFollowThroughLineOnScroll, { passive: true });
  updateFollowThroughLineOnScroll();
  window.addEventListener('resize', updateFollowThroughLineOnScroll, { passive: true });
  window.addEventListener('orientationchange', updateFollowThroughLineOnScroll, { passive: true });

  // Scroll reveal observer for content cards
  const stages = roadmapSection.querySelectorAll('.editorial-stage');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  stages.forEach(stage => observer.observe(stage));
}

/* ==========================================================================
   ATMOSPHERIC FALLING SKY - FLOATING LEAVES & GOLDEN DOLLAR SIGNS
   ========================================================================== */
function initFallingSkyAtmosphere() {
  const containers = document.querySelectorAll('.falling-sky-container');
  if (!containers.length) return;

  containers.forEach((container) => {
    if (container.dataset.initialized === 'true') return;
    container.dataset.initialized = 'true';

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 48 : 84;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < particleCount; i++) {
      const item = document.createElement('div');
      item.className = 'sky-fall-item';

      // 3 Atmospheric particle types: Botanical Leaf, Golden Dollar Sign ($), Luxury Banknote Bill
      const typeMode = i % 3;
      const isLeaf = typeMode === 0;
      const isDollarSign = typeMode === 1;
      const isDollarBill = typeMode === 2;

      const inner = document.createElement('div');
      let swayVariant = (i % 5) + 1;
      if (isDollarBill) {
        swayVariant = (i % 2 === 0) ? 6 : 7;
      }
      inner.className = `sky-fall-inner sway-variant-${swayVariant}`;

      if (isLeaf) {
        item.classList.add('leaf-item');
        const leafGradId = `leafGrad_${i}_${Math.random().toString(36).substr(2, 4)}`;
        const veinGradId = `veinGrad_${i}_${Math.random().toString(36).substr(2, 4)}`;
        const leafWidth = 18 + (i % 5) * 5; // 18px to 38px
        const leafHeight = Math.round(leafWidth * 1.38);
        inner.innerHTML = `
          <svg width="${leafWidth}" height="${leafHeight}" viewBox="0 0 32 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${leafGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#5E8C53" />
                <stop offset="45%" stop-color="#3F523E" />
                <stop offset="100%" stop-color="#243722" />
              </linearGradient>
              <linearGradient id="${veinGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#A2D786" />
                <stop offset="100%" stop-color="#5E8B4C" />
              </linearGradient>
            </defs>
            <path d="M 16 3 C 27 12 31 25 26 36 C 22 42 18 42 16 41 C 14 42 10 42 6 36 C 1 25 5 12 16 3 Z" 
                  fill="url(#${leafGradId})" stroke="#1E2E1D" stroke-width="0.75" />
            <path d="M 16 4 Q 16 23 16 41" stroke="url(#${veinGradId})" stroke-width="1.1" stroke-linecap="round" />
            <path d="M 16 13 Q 22 10 25 14" stroke="url(#${veinGradId})" stroke-width="0.65" stroke-linecap="round" />
            <path d="M 16 15 Q 10 12 7 16" stroke="url(#${veinGradId})" stroke-width="0.65" stroke-linecap="round" />
            <path d="M 16 22 Q 23 20 25 25" stroke="url(#${veinGradId})" stroke-width="0.65" stroke-linecap="round" />
            <path d="M 16 24 Q 9 22 7 27" stroke="url(#${veinGradId})" stroke-width="0.65" stroke-linecap="round" />
          </svg>
        `;
      } else if (isDollarSign) {
        item.classList.add('dollar-item');
        const dollarSize = 18 + (i % 6) * 4; // 18px to 38px
        inner.innerHTML = `<span style="font-size: ${dollarSize}px; font-family: 'Playfair Display', Georgia, serif; font-weight: 700;">$</span>`;
      } else {
        // Luxury Golden Dollar Banknote Bill
        item.classList.add('bill-item');
        const billGradId = `billGrad_${i}_${Math.random().toString(36).substr(2, 4)}`;
        const billBorderGradId = `billBrdGrad_${i}_${Math.random().toString(36).substr(2, 4)}`;
        const billWidth = 36 + (i % 5) * 4; // 36px to 52px
        const billHeight = Math.round(billWidth * 0.55); // 20px to 29px
        inner.innerHTML = `
          <svg width="${billWidth}" height="${billHeight}" viewBox="0 0 56 31" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="${billGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#1B3120" />
                <stop offset="50%" stop-color="#28462B" />
                <stop offset="100%" stop-color="#152618" />
              </linearGradient>
              <linearGradient id="${billBorderGradId}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FFF3D1" />
                <stop offset="40%" stop-color="#E5C07B" />
                <stop offset="80%" stop-color="#C69446" />
                <stop offset="100%" stop-color="#7A5214" />
              </linearGradient>
            </defs>
            <rect x="0.75" y="0.75" width="54.5" height="29.5" rx="2.5" fill="url(#${billGradId})" stroke="url(#${billBorderGradId})" stroke-width="1.2" />
            <rect x="2.8" y="2.8" width="50.4" height="25.4" rx="1.5" fill="none" stroke="url(#${billBorderGradId})" stroke-width="0.65" stroke-dasharray="2 1" opacity="0.85" />
            <text x="5" y="8" fill="#E5C07B" font-size="4" font-family="'Playfair Display', Georgia, serif" font-weight="700">$</text>
            <text x="51" y="8" fill="#E5C07B" font-size="4" font-family="'Playfair Display', Georgia, serif" font-weight="700" text-anchor="end">$</text>
            <text x="5" y="26.5" fill="#E5C07B" font-size="4" font-family="'Playfair Display', Georgia, serif" font-weight="700">$</text>
            <text x="51" y="26.5" fill="#E5C07B" font-size="4" font-family="'Playfair Display', Georgia, serif" font-weight="700" text-anchor="end">$</text>
            <ellipse cx="28" cy="15.5" rx="9" ry="8" fill="#142417" stroke="url(#${billBorderGradId})" stroke-width="0.9" />
            <text x="28" y="19" fill="url(#${billBorderGradId})" font-size="10.5" font-family="'Playfair Display', Georgia, serif" font-weight="800" text-anchor="middle">$</text>
            <line x1="8" y1="15.5" x2="16.5" y2="15.5" stroke="#C69446" stroke-width="0.5" opacity="0.6" />
            <line x1="39.5" y1="15.5" x2="48" y2="15.5" stroke="#C69446" stroke-width="0.5" opacity="0.6" />
          </svg>
        `;
      }

      item.appendChild(inner);

      // Distribute evenly across width with horizontal jitter
      const baseCol = (i / particleCount) * 94 + 2;
      const jitter = (Math.random() * 8 - 4);
      const leftPos = Math.max(1.5, Math.min(97, baseCol + jitter)).toFixed(2);

      // SUBSTANTIALLY DECREASED SPEED: Gentle, serene fall duration between 22s and 42s (over 2.5x slower)
      const duration = (22 + (i % 8) * 2.2 + Math.random() * 4).toFixed(2);
      // Negative delays distribute particles naturally from the sky across the whole height on initial load
      const delay = (-1 * (Math.random() * 45)).toFixed(2);
      const scale = (0.7 + (i % 6) * 0.1).toFixed(2);
      const opacity = (0.58 + Math.random() * 0.38).toFixed(2);

      item.style.left = `${leftPos}%`;
      item.style.animationDuration = `${duration}s`;
      item.style.animationDelay = `${delay}s`;
      item.style.opacity = opacity;
      item.style.transform = `scale(${scale})`;

      fragment.appendChild(item);
    }

    container.appendChild(fragment);
  });
}





