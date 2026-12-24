(() => {
  "use strict";

  /* ========================================================================
     0. Cinematic Preloader & Coordinated Entrance
     ======================================================================== */
  const preloader = document.getElementById("preloader");
  const preloaderPercent = document.getElementById("preloader-percent");
  const preloaderProgressBar = document.getElementById("preloader-progress-bar");

  let hasTriggeredEntrance = false;
  let playHeroEntrance = () => {};

  function triggerEntranceOnce() {
    if (hasTriggeredEntrance) return;
    hasTriggeredEntrance = true;
    playHeroEntrance();
    animateStatCounters();
  }

  function finishPreloader(immediate = false) {
    document.body.classList.remove("is-preloading");
    document.body.classList.add("is-loaded");

    if (!preloader) {
      triggerEntranceOnce();
      return;
    }

    if (immediate) {
      preloader.classList.add("is-leaving", "is-hidden");
      preloader.setAttribute("aria-hidden", "true");
      triggerEntranceOnce();
      return;
    }

    preloader.classList.add("is-leaving");
    // Start hero reveal slightly as the curtain lifts
    window.setTimeout(triggerEntranceOnce, 220);

    let cleanedUp = false;
    const hideOverlay = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      preloader.classList.add("is-hidden");
      preloader.setAttribute("aria-hidden", "true");
      triggerEntranceOnce();
    };

    preloader.addEventListener("transitionend", (event) => {
      if (event.target === preloader && event.propertyName === "transform") {
        hideOverlay();
      }
    });

    window.setTimeout(hideOverlay, 950);
  }

  function startPreloader() {
    if (preloader && preloaderPercent) {
      const durationMs = 1550;
      let startTime = null;
      let lastValue = -1;

      const stepPreloader = (timestamp) => {
        if (startTime === null) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentPercent = Math.round(eased * 100);

        if (currentPercent !== lastValue) {
          lastValue = currentPercent;
          preloaderPercent.textContent = String(currentPercent);
          if (preloaderProgressBar) {
            preloaderProgressBar.style.width = `${currentPercent}%`;
          }
        }

        if (progress < 1) {
          window.requestAnimationFrame(stepPreloader);
        } else {
          window.setTimeout(() => finishPreloader(false), 180);
        }
      };

      window.requestAnimationFrame(stepPreloader);
    } else {
      finishPreloader(true);
    }
  }

  /* ========================================================================
     1. Sticky Header Glass State & Scroll-to-Top Brand Link
     ======================================================================== */
  const header = document.getElementById("site-header");
  const brandLink = document.getElementById("brand-link");
  const backToTopLink = document.getElementById("back-to-top");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");
  const yearEl = document.getElementById("current-year");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const updateHeaderOnScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 16);
  };

  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  if (brandLink) {
    brandLink.addEventListener("click", (event) => {
      event.preventDefault();
      closeMobileMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (backToTopLink) {
    backToTopLink.addEventListener("click", (event) => {
      event.preventDefault();
      closeMobileMenu();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ========================================================================
     2. Mobile Hamburger Navigation
     ======================================================================== */
  function openMobileMenu() {
    if (!navToggle || !navMenu || !header) return;
    navMenu.classList.add("is-open");
    header.classList.add("is-menu-open");
    navToggle.setAttribute("aria-expanded", "true");
  }

  function closeMobileMenu() {
    if (!navToggle || !navMenu || !header) return;
    navMenu.classList.remove("is-open");
    header.classList.remove("is-menu-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        closeMobileMenu();
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    });

    document.addEventListener("click", (event) => {
      if (!header || !navMenu.classList.contains("is-open")) return;
      if (!header.contains(event.target)) {
        closeMobileMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        closeMobileMenu();
      }
    });
  }

  /* ========================================================================
     3. Active Section Highlight on Scroll
     ======================================================================== */
  const sections = document.querySelectorAll("main section[id]");
  if ("IntersectionObserver" in window && sections.length > 0 && navLinks.length > 0) {
    const linkById = new Map();
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        linkById.set(href.slice(1), link);
      }
    });

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => link.classList.remove("is-active"));
          const activeLink = linkById.get(entry.target.id);
          if (activeLink) {
            activeLink.classList.add("is-active");
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ========================================================================
     4. Stat Counter Animation (3+, 4+, 2026)
     ======================================================================== */
  function animateStatCounters() {
    const statEls = document.querySelectorAll(".stat-value[data-count-target]");
    if (statEls.length === 0) return;

    statEls.forEach((el) => {
      const target = Number(el.dataset.countTarget);
      const suffix = el.dataset.countSuffix || "";
      if (!Number.isFinite(target)) return;

      const startValue = target > 100 ? Math.max(0, target - 60) : 0;
      const duration = target > 100 ? 1250 : 1050;
      let startTime = null;
      let lastRendered = -1;

      const step = (timestamp) => {
        if (startTime === null) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startValue + (target - startValue) * eased);

        if (current !== lastRendered) {
          lastRendered = current;
          el.textContent = `${current}${suffix}`;
        }

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      };

      el.textContent = `${startValue}${suffix}`;
      window.requestAnimationFrame(step);
    });
  }

  /* ========================================================================
     5. GSAP + ScrollTrigger Reveals (with IntersectionObserver Fallback)
     ======================================================================== */
  function setupScrollAnimations() {
    const heroItems = [
      document.querySelector(".hero-eyebrow"),
      document.querySelector(".hero-title"),
      document.querySelector(".hero-subtitle"),
      document.querySelector(".hero-pitch"),
      ...document.querySelectorAll(".hero-actions .btn"),
    ].filter(Boolean);

    const heroVisual = document.querySelector(".portrait-stage");
    const heroStats = document.querySelectorAll(".hero-stats .stat-card");
    const revealEls = document.querySelectorAll("[data-reveal]");

    const hasGSAP = typeof window.gsap !== "undefined";
    const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";

    if (hasGSAP) {
      const gsap = window.gsap;
      if (hasScrollTrigger) {
        gsap.registerPlugin(window.ScrollTrigger);
      }

      gsap.set(heroItems, {
        opacity: 0,
        y: 26,
        rotationX: 6,
        transformPerspective: 1000,
      });

      if (heroVisual) {
        gsap.set(heroVisual, {
          opacity: 0,
          y: 28,
          scale: 0.96,
          rotationY: -4,
          transformPerspective: 1100,
        });
      }

      if (heroStats.length > 0) {
        gsap.set(heroStats, {
          opacity: 0,
          y: 28,
          rotationX: 8,
          transformPerspective: 1000,
        });
      }

      playHeroEntrance = () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform" } });
        tl.to(heroItems, {
          opacity: 1,
          y: 0,
          rotationX: 0,
          duration: 0.72,
          stagger: 0.08,
        });

        if (heroVisual) {
          tl.to(
            heroVisual,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              rotationY: 0,
              duration: 0.9,
            },
            "-=0.52"
          );
        }

        if (heroStats.length > 0) {
          tl.to(
            heroStats,
            {
              opacity: 1,
              y: 0,
              rotationX: 0,
              duration: 0.7,
              stagger: 0.1,
            },
            "-=0.55"
          );
        }
      };

      if (hasScrollTrigger && revealEls.length > 0) {
        let projectIndex = 0;
        let skillIndex = 0;
        let certIndex = 0;
        revealEls.forEach((el) => {
          const isProjectCard = el.classList.contains("project-card");
          const isSkillCard = el.classList.contains("skill-card");
          const isCertCard = el.classList.contains("cert-card");
          let delay = 0;
          if (isProjectCard) {
            delay = (projectIndex % 3) * 0.1;
            projectIndex += 1;
          } else if (isSkillCard) {
            delay = (skillIndex % 3) * 0.1;
            skillIndex += 1;
          } else if (isCertCard) {
            delay = (certIndex % 2) * 0.12;
            certIndex += 1;
          }

          gsap.fromTo(
            el,
            {
              opacity: 0,
              y: 36,
              rotationX: 6,
              transformPerspective: 1000,
            },
            {
              opacity: 1,
              y: 0,
              rotationX: 0,
              duration: 0.8,
              delay,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                once: true,
              },
            }
          );
        });
      } else {
        setupFallbackReveal(revealEls);
      }
    } else {
      document.documentElement.classList.add("no-gsap");
      setupFallbackReveal(revealEls);
    }
  }

  function setupFallbackReveal(elements) {
    if (!elements || elements.length === 0) return;
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     6. 3D Perspective Tilt & Moving Crimson Glare
     ======================================================================== */
  const TILT_SELECTOR = "[data-tilt], .portrait-frame, .stat-card, .project-card, .cert-card";
  const attachedTiltElements = new WeakSet();

  function attachTilt(el) {
    if (attachedTiltElements.has(el)) return;
    attachedTiltElements.add(el);

    const maxTilt = Number(el.dataset.tiltMax) || 9;
    let rafId = null;
    let lastEvent = null;

    const applyTilt = () => {
      rafId = null;
      if (!lastEvent) return;

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const xRatio = (lastEvent.clientX - rect.left) / rect.width;
      const yRatio = (lastEvent.clientY - rect.top) / rect.height;
      const clampedX = Math.max(0, Math.min(1, xRatio));
      const clampedY = Math.max(0, Math.min(1, yRatio));

      const rotateY = (clampedX - 0.5) * maxTilt * 2;
      const rotateX = (0.5 - clampedY) * maxTilt * 2;

      el.style.setProperty("--tilt-rx", `${rotateX.toFixed(2)}deg`);
      el.style.setProperty("--tilt-ry", `${rotateY.toFixed(2)}deg`);
      el.style.setProperty("--tilt-tz", "8px");
      el.style.setProperty("--glare-x", `${(clampedX * 100).toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${(clampedY * 100).toFixed(1)}%`);
      el.style.setProperty("--glare-opacity", "1");
    };

    const resetTilt = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastEvent = null;
      el.classList.remove("is-tilting");
      el.style.setProperty("--tilt-rx", "0deg");
      el.style.setProperty("--tilt-ry", "0deg");
      el.style.setProperty("--tilt-tz", "0px");
      el.style.setProperty("--glare-opacity", "0");
    };

    el.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch") return;
      el.classList.add("is-tilting");
    });

    el.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") return;
      lastEvent = event;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyTilt);
      }
    });

    el.addEventListener("pointerleave", resetTilt);
    el.addEventListener("pointercancel", resetTilt);
  }

  function initTiltSurfaces(root = document) {
    root.querySelectorAll(TILT_SELECTOR).forEach(attachTilt);
  }

  initTiltSurfaces();

  if ("MutationObserver" in window) {
    const mainEl = document.querySelector("main");
    if (mainEl) {
      const tiltObserver = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType !== 1) return;
            if (node.matches(TILT_SELECTOR)) {
              attachTilt(node);
            }
            initTiltSurfaces(node);
          });
        });
      });
      tiltObserver.observe(mainEl, { childList: true, subtree: true });
    }
  }

  /* ========================================================================
     6b. Interactive Capabilities Accordion (#capabilities)
     ======================================================================== */
  function initCapabilitiesAccordion() {
    const accordions = document.querySelectorAll("[data-accordion]");
    accordions.forEach((accordion) => {
      const items = accordion.querySelectorAll(".capability-item");
      items.forEach((item) => {
        const trigger = item.querySelector(".capability-trigger");
        if (!trigger) return;

        trigger.addEventListener("click", () => {
          const isCurrentlyOpen = item.classList.contains("is-open");

          items.forEach((otherItem) => {
            if (otherItem === item) return;
            otherItem.classList.remove("is-open");
            const otherTrigger = otherItem.querySelector(".capability-trigger");
            if (otherTrigger) {
              otherTrigger.setAttribute("aria-expanded", "false");
            }
          });

          const nextState = !isCurrentlyOpen;
          item.classList.toggle("is-open", nextState);
          trigger.setAttribute("aria-expanded", String(nextState));
        });
      });
    });
  }

  initCapabilitiesAccordion();

  /* ========================================================================
     6c. Interactive 3D Lanyard ID Badge (#about)
     ======================================================================== */
  (() => {
    const pivot = document.getElementById("badgePivot");
    const strap = document.getElementById("lanyardStrap");
    const cardInner = document.getElementById("idCardInner");
    if (!pivot || !strap || !cardInner) return;

    const BASE_STRAP = 90;
    const MIN_STRAP = 70;
    const MAX_STRAP = 165;
    const MAX_ANGLE = 20;

    let angle = 2;
    let angleVel = 0;
    let strapHeight = BASE_STRAP;
    let strapVel = 0;

    let dragging = false;
    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let startAngle = 0;
    let totalMove = 0;

    const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

    const render = () => {
      pivot.style.transform = `rotate(${angle.toFixed(2)}deg)`;
      strap.style.height = `${strapHeight.toFixed(1)}px`;
    };

    pivot.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startAngle = angle;
      totalMove = 0;
      angleVel = 0;
      strapVel = 0;
      pivot.classList.add("is-dragging");

      try {
        pivot.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    });

    pivot.addEventListener("pointermove", (e) => {
      if (!dragging || e.pointerId !== activePointerId) return;

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      totalMove = Math.max(totalMove, Math.hypot(dx, dy));

      const nextAngle = clamp(startAngle - dx * 0.14, -MAX_ANGLE, MAX_ANGLE);
      angleVel = (nextAngle - angle) * 1.1;
      angle = nextAngle;

      strapHeight = clamp(BASE_STRAP + dy * 0.45, MIN_STRAP, MAX_STRAP);
      render();
    });

    const releaseBadge = (e) => {
      if (!dragging || (e.pointerId !== undefined && e.pointerId !== activePointerId)) return;

      dragging = false;
      pivot.classList.remove("is-dragging");

      try {
        if (activePointerId !== null && pivot.hasPointerCapture(activePointerId)) {
          pivot.releasePointerCapture(activePointerId);
        }
      } catch {
        // Ignore if already released
      }
      activePointerId = null;

      if (e.type === "pointerup" && totalMove < 6) {
        cardInner.classList.toggle("is-flipped");
      }
    };

    pivot.addEventListener("pointerup", releaseBadge);
    pivot.addEventListener("pointercancel", releaseBadge);

    let t = 0;
    function animate() {
      t += 0.025;
      if (!dragging) {
        // Damped spring pendulum rotation settling into gentle idle sway
        const idleTarget = Math.sin(t) * 2.2;
        const angleForce = (idleTarget - angle) * 0.045;
        angleVel = (angleVel + angleForce) * 0.955;
        angle += angleVel;
        if (angle > MAX_ANGLE) {
          angle = MAX_ANGLE;
          angleVel *= -0.35;
        } else if (angle < -MAX_ANGLE) {
          angle = -MAX_ANGLE;
          angleVel *= -0.35;
        }

        // Elastic strap spring-back toward 90px
        const strapForce = (BASE_STRAP - strapHeight) * 0.14;
        strapVel = (strapVel + strapForce) * 0.84;
        strapHeight = clamp(strapHeight + strapVel, 65, 175);

        render();
      }
      window.requestAnimationFrame(animate);
    }

    render();
    window.requestAnimationFrame(animate);
  })();

  /* ========================================================================
     6d. Certificates Lightbox Modal (#certificates)
     ======================================================================== */
  function initCertificateLightbox() {
    const thumbImgs = document.querySelectorAll(".cert-thumb-img");
    thumbImgs.forEach((img) => {
      img.addEventListener("error", () => {
        img.classList.add("is-missing");
      });
      if (img.complete && img.naturalWidth === 0) {
        img.classList.add("is-missing");
      }
    });

    const modal = document.getElementById("certModal");
    const modalImg = document.getElementById("certModalImg");
    const modalTitle = document.getElementById("certModalTitle");
    const modalIssuer = document.getElementById("certModalIssuer");
    const modalClose = document.getElementById("certModalClose");
    const modalEmpty = document.getElementById("certModalEmpty");
    const modalPath = document.getElementById("certModalPath");
    const viewButtons = document.querySelectorAll(".cert-view-btn");

    if (!modal || !modalImg || !modalTitle || !modalIssuer || !modalClose) return;

    let lastTrigger = null;

    const showEmptyState = (src) => {
      modalImg.hidden = true;
      modalImg.removeAttribute("src");
      if (modalEmpty) modalEmpty.hidden = false;
      if (modalPath) modalPath.textContent = src || "./assets/certs/";
    };

    const openModal = (btn) => {
      lastTrigger = btn;
      const title = btn.dataset.certTitle || "Certificate Preview";
      const issuer = btn.dataset.certIssuer || "VERIFIED";
      const src = btn.dataset.certImg || "";

      modalTitle.textContent = title;
      modalIssuer.textContent = issuer;

      if (modalEmpty) modalEmpty.hidden = true;
      modalImg.hidden = false;
      modalImg.alt = `${title} certificate`;
      modalImg.onerror = () => showEmptyState(src);
      modalImg.src = src;

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-modal-open");
      modalClose.focus();
    };

    const closeModal = () => {
      if (!modal.classList.contains("is-open")) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-modal-open");
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
      lastTrigger = null;
    };

    viewButtons.forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn));
    });

    modalClose.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  initCertificateLightbox();

  // Initialize animations & start preloader
  setupScrollAnimations();
  startPreloader();

  /* ========================================================================
     7. Ambient Canvas — 3D-Depth Red Bokeh & Rising Embers + Mouse Parallax
     ======================================================================== */
  const canvas = document.getElementById("ambient-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let animationFrameId = null;
  let particles = [];

  // Smooth mouse parallax offset (-0.5 to 0.5)
  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentMouseX = 0;
  let currentMouseY = 0;
  const MAX_PARALLAX_SHIFT = 32;

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch" || width === 0 || height === 0) {
        return;
      }
      targetMouseX = event.clientX / width - 0.5;
      targetMouseY = event.clientY / height - 0.5;
    },
    { passive: true }
  );

  const EMBER_COLORS = [
    [255, 26, 26],   // #ff1a1a
    [229, 9, 20],    // #e50914
    [255, 84, 72],   // bright ember highlight
  ];

  const BOKEH_COLORS = [
    [255, 26, 26],
    [229, 9, 20],
    [255, 48, 48],
  ];

  function createParticle(type, spawnAtBottom = false) {
    if (type === "bokeh") {
      const depth = 0.2 + Math.random() * 0.4;
      const radius = 32 + Math.random() * 68;
      return {
        type: "bokeh",
        depth,
        x: Math.random() * width,
        y: spawnAtBottom ? height + radius + Math.random() * 60 : Math.random() * height,
        radius,
        vy: -(0.22 + depth * 0.45),
        vx: (Math.random() - 0.5) * 0.16,
        driftAmp: 0.12 + Math.random() * 0.24,
        driftFreq: 0.003 + Math.random() * 0.005,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.09 + Math.random() * 0.14,
        color: BOKEH_COLORS[Math.floor(Math.random() * BOKEH_COLORS.length)],
      };
    }

    const depth = 0.55 + Math.random() * 0.75;
    const radius = (1 + Math.random() * 1.9) * (0.75 + depth * 0.35);
    return {
      type: "ember",
      depth,
      x: Math.random() * width,
      y: spawnAtBottom ? height + Math.random() * 40 : Math.random() * height,
      radius,
      vy: -(0.24 + depth * 0.46),
      vx: (Math.random() - 0.5) * 0.2,
      driftAmp: 0.12 + Math.random() * 0.26,
      driftFreq: 0.004 + Math.random() * 0.008,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.26 + Math.random() * 0.48,
      color: EMBER_COLORS[Math.floor(Math.random() * EMBER_COLORS.length)],
    };
  }

  function getParticleCounts() {
    const area = width * height;
    const bokehCount = Math.max(12, Math.min(24, Math.round(area / 95000)));
    const emberCount = Math.max(24, Math.min(58, Math.round(area / 34000)));
    return { bokehCount, emberCount };
  }

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { bokehCount, emberCount } = getParticleCounts();
    const nextParticles = [];

    const existingBokeh = particles.filter((p) => p.type === "bokeh");
    const existingEmbers = particles.filter((p) => p.type === "ember");

    for (let i = 0; i < bokehCount; i += 1) {
      nextParticles.push(existingBokeh[i] || createParticle("bokeh", false));
    }
    for (let i = 0; i < emberCount; i += 1) {
      nextParticles.push(existingEmbers[i] || createParticle("ember", false));
    }

    // Sort back-to-front by depth for realistic layering
    nextParticles.sort((a, b) => a.depth - b.depth);
    particles = nextParticles;
  }

  function drawParticle(p, offsetX, offsetY) {
    const [r, g, b] = p.color;
    const drawX = p.x + offsetX;
    const drawY = p.y + offsetY;

    if (p.type === "bokeh") {
      const gradient = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, p.radius);
      gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${p.alpha.toFixed(3)})`);
      gradient.addColorStop(0.48, `rgba(${r}, ${g}, ${b}, ${(p.alpha * 0.55).toFixed(3)})`);
      gradient.addColorStop(0.82, `rgba(${r}, ${g}, ${b}, ${(p.alpha * 0.16).toFixed(3)})`);
      gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(drawX, drawY, p.radius, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const glowRadius = p.radius * 4.8;
    const gradient = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, glowRadius);
    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${p.alpha.toFixed(3)})`);
    gradient.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, ${(p.alpha * 0.35).toFixed(3)})`);
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(drawX, drawY, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 198, 190, ${(p.alpha * 0.82).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(drawX, drawY, p.radius * 0.52, 0, Math.PI * 2);
    ctx.fill();
  }

  let tick = 0;
  function animate() {
    ctx.clearRect(0, 0, width, height);
    tick += 1;

    currentMouseX += (targetMouseX - currentMouseX) * 0.05;
    currentMouseY += (targetMouseY - currentMouseY) * 0.05;

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.y += p.vy;
      p.x += p.vx + Math.sin(tick * p.driftFreq + p.phase) * p.driftAmp;

      const wrapPad = p.type === "bokeh" ? p.radius + 30 : 28;
      if (p.y < -wrapPad) {
        particles[i] = createParticle(p.type, true);
      } else if (p.x < -wrapPad) {
        p.x = width + wrapPad;
      } else if (p.x > width + wrapPad) {
        p.x = -wrapPad;
      }

      const parallaxOffsetX = currentMouseX * MAX_PARALLAX_SHIFT * p.depth;
      const parallaxOffsetY = currentMouseY * MAX_PARALLAX_SHIFT * p.depth;
      drawParticle(particles[i], parallaxOffsetX, parallaxOffsetY);
    }

    animationFrameId = window.requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (animationFrameId !== null) return;
    animationFrameId = window.requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  resizeCanvas();
  startAnimation();

  let resizeTimer = null;
  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeCanvas();
      }, 120);
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAnimation();
    } else {
      startAnimation();
    }
  });
})();
