/* ============================================
   MAIN JS - Envelope, nav, scroll effects
   ============================================ */

document.addEventListener("DOMContentLoaded", () => {
  // ---------- ENVELOPE ----------
  const envelopeScreen = document.getElementById("envelopeScreen");
  const envelope = document.getElementById("envelope");
  const openBtn = document.getElementById("openSurpriseBtn");
  const siteWrapper = document.getElementById("siteWrapper");

  // Lock scroll initially
  document.body.style.overflow = "hidden";

  function openEnvelope(e) {
    if (e) e.preventDefault(); // Prevent any default button behavior
    
    // Prevent double-clicking
    if (envelope.classList.contains("shaking") || envelope.classList.contains("opening")) return;

    // 1. Shake and hide button
    envelope.classList.add("shaking");
    if (openBtn) {
      openBtn.style.opacity = "0";
      openBtn.style.pointerEvents = "none";
    }
    
    // 2. Start floral celebration
    if (window.FloralCelebration) {
      window.FloralCelebration.start();
      const bg = document.getElementById("floralBackground");
      if (bg) bg.classList.add("active");
    }

    // 3. Open flap
    setTimeout(() => {
      envelope.classList.remove("shaking");
      envelope.classList.add("opening");
    }, 600);

    // 4. Zoom out and reveal site
    setTimeout(() => {
      envelope.style.transform = "scale(2.5) translateY(-20px)";
      envelope.style.opacity = "0";
      envelopeScreen.style.background = "transparent";
      
      if (siteWrapper) siteWrapper.classList.add("visible");
      document.body.style.overflow = "";
      
      const welcome = document.getElementById("welcomeReveal");
      if (welcome) setTimeout(() => welcome.classList.add("visible"), 400);
      
      setTimeout(() => {
        envelopeScreen.classList.add("hidden");
      }, 800);
      
    }, 2000);
  }

  // Attach listeners to EVERYTHING possible so it can't miss
  if (openBtn) openBtn.addEventListener("click", openEnvelope);
  if (envelope) envelope.addEventListener("click", openEnvelope);

  // ---------- NAVBAR SCROLL ----------
  const navbar = document.getElementById("navbar");
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");

  function onScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = progress + "%";
    if (navbar) navbar.classList.toggle("scrolled", scrollY > 30);
    if (backToTop) backToTop.classList.toggle("visible", scrollY > 500);
    updateActiveNav();
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  // ---------- MOBILE NAV ----------
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navToggle.classList.toggle("open");
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", () => {
        navToggle.classList.remove("open");
        navLinks.classList.remove("open");
      });
    });
  }

  // ---------- ACTIVE NAV ----------
  const sections = document.querySelectorAll("section[id]");
  const navItems = document.querySelectorAll(".nav-link");
  function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    let current = "hero";
    sections.forEach(sec => { if (sec.offsetTop <= scrollY) current = sec.id; });
    navItems.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + current));
  }

  // ---------- BACK TO TOP ----------
  if (backToTop) backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // ---------- SCROLL REVEAL ----------
  const revealEls = document.querySelectorAll(".section-tag,.section-title,.about-text,.about-card,.fav-card,.timeline-item,.journal-card,.note-card");
  revealEls.forEach(el => el.classList.add("reveal"));
  
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
    revealEls.forEach(el => io.observe(el));
  } else {
    // Fallback for old browsers
    revealEls.forEach(el => el.classList.add("visible"));
  }

  // ---------- YEAR ----------
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  onScroll();

  // ============================================
  // PHASED MAGICAL CELEBRATION ENGINE
  // ============================================
  const FloralCelebration = (() => {
    const container = document.getElementById("floralBackground");
    if (!container) return { start: () => {}, stop: () => {} };

    let isRunning = false;
    let maxParticles = 60;
    let particles = [];
    let butterflies = [];
    let bubbles = [];
    
    // Timers for phases
    let timers = [];
    let spawnInterval = null;
    let heroBubbleInterval = null;
    
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;

    function getRandom(min, max) {
      return Math.random() * (max - min) + min;
    }

    // --- SVG GENERATOR ---
    function getButterflySVG(color1, color2, color3, isLarge) {
      const uid = Math.random().toString(36).substring(2, 7);
      const glassFilter = isLarge ? `
        <filter id="glass-${uid}">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
          <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" result="glow" />
          <feComposite in="SourceGraphic" in2="glow" operator="over" />
        </filter>
      ` : '';

      return `
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="wingGrad-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${color1}" stop-opacity="0.85" />
              <stop offset="50%" stop-color="${color2}" stop-opacity="0.6" />
              <stop offset="100%" stop-color="${color3}" stop-opacity="0.3" />
            </linearGradient>
            <linearGradient id="wingGradRight-${uid}" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="${color1}" stop-opacity="0.85" />
              <stop offset="50%" stop-color="${color2}" stop-opacity="0.6" />
              <stop offset="100%" stop-color="${color3}" stop-opacity="0.3" />
            </linearGradient>
            ${glassFilter}
          </defs>
          <g ${isLarge ? `filter="url(#glass-${uid})"` : ''}>
            <g class="wing-left">
              <path d="M50,50 C20,10 0,30 10,60 C20,90 50,50 50,50 Z" fill="url(#wingGrad-${uid})" stroke="rgba(255,255,255,0.8)" stroke-width="1.5"/>
              <path d="M50,50 C35,35 20,40 15,55 M50,50 C40,45 30,55 25,70" stroke="rgba(255,255,255,0.5)" stroke-width="1" fill="none"/>
              <path d="M50,50 C30,60 10,80 30,95 C50,100 50,50 50,50 Z" fill="url(#wingGrad-${uid})" stroke="rgba(255,255,255,0.8)" stroke-width="1.5"/>
            </g>
            <g class="wing-right">
              <path d="M50,50 C80,10 100,30 90,60 C80,90 50,50 50,50 Z" fill="url(#wingGradRight-${uid})" stroke="rgba(255,255,255,0.8)" stroke-width="1.5"/>
              <path d="M50,50 C65,35 80,40 85,55 M50,50 C60,45 70,55 75,70" stroke="rgba(255,255,255,0.5)" stroke-width="1" fill="none"/>
              <path d="M50,50 C70,60 90,80 70,95 C50,100 50,50 50,50 Z" fill="url(#wingGradRight-${uid})" stroke="rgba(255,255,255,0.8)" stroke-width="1.5"/>
            </g>
            <path d="M48,40 L50,65 L52,40 Z" fill="#4a3b4c" opacity="0.9" />
            <path d="M48,40 C40,20 35,10 30,5" stroke="#4a3b4c" stroke-width="1.5" fill="none" opacity="0.7" />
            <path d="M52,40 C60,20 65,10 70,5" stroke="#4a3b4c" stroke-width="1.5" fill="none" opacity="0.7" />
            <ellipse cx="30" cy="40" rx="8" ry="15" fill="rgba(255,255,255,0.5)" transform="rotate(-30 30 40)" />
            <ellipse cx="70" cy="40" rx="8" ry="15" fill="rgba(255,255,255,0.5)" transform="rotate(30 70 40)" />
          </g>
        </svg>
      `;
    }

    // --- BUTTERFLY CREATION ---
    function createButterfly(forceSize = null, startX = null, startY = null) {
      if (butterflies.length >= (isMobile ? 8 : 15) || prefersReducedMotion) return null;

      const el = document.createElement("div");
      let sizeClass, sizePx;
      
      const randSize = forceSize ? (forceSize === 'large' ? 1 : forceSize === 'medium' ? 0.6 : 0.2) : Math.random();
      
      if (randSize > 0.8) {
        sizeClass = "butterfly-size-large"; sizePx = getRandom(120, 170);
      } else if (randSize > 0.4) {
        sizeClass = "butterfly-size-medium"; sizePx = getRandom(50, 90);
      } else {
        sizeClass = "butterfly-size-small"; sizePx = getRandom(20, 40);
      }

      el.className = `butterfly flying ${sizeClass}`;
      
      const colors = [
        ["#ffb8d0", "#e6b8ff", "#b8e6ff"],
        ["#b8ffcc", "#e6ffb8", "#ffffb8"],
        ["#ffb8b8", "#ffd6b8", "#ffffb8"],
        ["#b8f0ff", "#b8ffd6", "#e6b8ff"],
        ["#ffd6b8", "#ffb8e6", "#b8b8ff"],
        ["#d6b8ff", "#ffb8d6", "#b8ffff"]
      ];
      const colorSet = colors[Math.floor(Math.random() * colors.length)];
      
      el.innerHTML = getButterflySVG(colorSet[0], colorSet[1], colorSet[2], randSize > 0.8);
      
      el.style.width = `${sizePx}px`;
      el.style.height = `${sizePx}px`;
      
      const flapSpeed = sizeClass === "butterfly-size-small" ? getRandom(0.15, 0.25) : getRandom(0.3, 0.5);
      el.style.setProperty("--flap-speed", `${flapSpeed}s`);

      const sx = startX !== null ? startX : getRandom(-10, 110);
      const sy = startY !== null ? startY : getRandom(10, 90);
      
      el.style.left = `${sx}vw`;
      el.style.top = `${sy}vh`;

      container.appendChild(el);
      butterflies.push(el);

      animateButterflyFlight(el, sx, sy, sizeClass);

      // Auto-cleanup
      setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
        butterflies = butterflies.filter(b => b !== el);
      }, 25000); // 25 seconds lifespan
      
      return el;
    }

    function animateButterflyFlight(el, startX, startY, sizeClass) {
      let x = startX;
      let y = startY;
      let angle = getRandom(0, 360);
      const speed = sizeClass === "butterfly-size-large" ? getRandom(0.04, 0.08) : getRandom(0.08, 0.16);

      const interval = setInterval(() => {
        if (!isRunning) { clearInterval(interval); return; }
        
        angle += getRandom(-15, 15);
        x += Math.cos(angle * Math.PI / 180) * speed;
        y += Math.sin(angle * Math.PI / 180) * speed;

        if (x < -10 || x > 110) angle = 180 - angle;
        if (y < -10 || y > 110) angle = -angle;

        const bob = Math.sin(Date.now() / 500) * 4;
        el.style.left = `${x}vw`;
        el.style.top = `calc(${y}vh + ${bob}px)`;
        el.style.transform = `rotate(${angle}deg)`;
        
        // Sparkle trails for large/medium butterflies
        if (sizeClass !== "butterfly-size-small" && Math.random() > 0.96) {
          createButterflySparkles(el);
        }
      }, 50);
    }

    function createButterflySparkles(parentEl) {
      const sparkle = document.createElement("div");
      sparkle.className = "butterfly-sparkle";
      const rect = parentEl.getBoundingClientRect();
      sparkle.style.left = `${rect.left + rect.width / 2}px`;
      sparkle.style.top = `${rect.top + rect.height / 2}px`;
      sparkle.style.position = "fixed";
      document.body.appendChild(sparkle);
      setTimeout(() => sparkle.remove(), 1500);
    }

    // --- BUBBLES ---
    function createRainbowBubble(heroMode = false, forceX = null, forceY = null) {
      if (bubbles.length >= (isMobile ? 15 : 30) || prefersReducedMotion) return;

      const el = document.createElement("div");
      el.className = "rainbow-bubble";
      
      let size = heroMode ? getRandom(60, 150) : getRandom(15, 50);
      let x, y;

      if (forceX !== null && forceY !== null) {
        x = forceX;
        y = forceY;
        el.style.position = "fixed";
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.animation = `expandBubble ${getRandom(3, 5)}s ease-out forwards`;
      } else if (heroMode) {
        const heroCollage = document.querySelector(".hero-collage");
        if (heroCollage) {
          const rect = heroCollage.getBoundingClientRect();
          x = rect.left + getRandom(-30, rect.width + 30);
          y = rect.top + getRandom(-30, rect.height + 30);
          el.style.position = "fixed";
          el.style.left = `${x}px`;
          el.style.top = `${y}px`;
          el.style.animation = `expandBubble ${getRandom(4, 7)}s ease-out forwards`;
        }
      } else {
        x = getRandom(0, 100);
        y = getRandom(20, 100);
        el.style.left = `${x}vw`;
        el.style.top = `${y}vh`;
        el.style.setProperty("--scale", getRandom(0.5, 1.5));
        el.style.setProperty("--drift", `${getRandom(-50, 50)}px`);
        el.style.animation = `floatRainbowBubble ${getRandom(10, 18)}s linear forwards`;
      }

      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      
      container.appendChild(el);
      bubbles.push(el);

      setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
        bubbles = bubbles.filter(b => b !== el);
      }, 18000);
    }

    // --- GENERAL PARTICLES ---
    function createParticle(type) {
      if (particles.length >= maxParticles || prefersReducedMotion) return;
      const el = document.createElement("div");
      el.className = `particle ${type}`;
      
      const size = getRandom(0.5, 1.5);
      const duration = getRandom(8, 15);
      const delay = getRandom(0, 5);
      
      el.style.setProperty("--scale", size);
      el.style.setProperty("--drift", `${getRandom(-100, 100)}px`);
      el.style.setProperty("--rot", `${getRandom(-360, 360)}deg`);
      el.style.left = `${getRandom(0, 100)}vw`;
      
      if (type === "petal") el.style.animation = `fallPetal ${duration}s linear ${delay}s infinite`;
      else if (type === "flower") {
        el.innerHTML = `<svg viewBox="0 0 24 24" fill="#ff6b6b"><path d="M12 2C12 2 8 6 8 10C8 14 12 18 12 18C12 18 16 14 16 10C16 6 12 2 12 2Z"/><circle cx="12" cy="10" r="3" fill="#ffb8b8"/></svg>`;
        el.style.animation = `floatFlower ${duration}s linear ${delay}s infinite`;
      } else if (type === "sparkle") {
        el.style.left = `${getRandom(0, 100)}vw`;
        el.style.top = `${getRandom(0, 100)}vh`;
        el.style.animation = `twinkleSparkle ${getRandom(1.5, 3.5)}s ease-in-out ${delay}s infinite`;
      }

      container.appendChild(el);
      particles.push(el);
    }

    // --- THE CINEMATIC PHASE TIMELINE ---
    function startPhases() {
      if (prefersReducedMotion) return;

      // PHASE 1: The First Butterfly (0 - 3s)
      timers.push(setTimeout(() => {
        // Spawn one large butterfly entering from the left
        const heroButterfly = createButterfly('large', -10, 40);
        
        // Bubbles trailing the first butterfly
        let bubbleCount = 0;
        const bubbleTrail = setInterval(() => {
          if (bubbleCount > 15 || !isRunning) { clearInterval(bubbleTrail); return; }
          if (heroButterfly) {
            const rect = heroButterfly.getBoundingClientRect();
            createRainbowBubble(false, rect.left, rect.top);
          }
          bubbleCount++;
        }, 200);
      }, 100));

      // PHASE 2: Population Increase (3 - 7s)
      timers.push(setTimeout(() => {
        createButterfly('small');
        createButterfly('small');
      }, 3000));

      timers.push(setTimeout(() => {
        createButterfly('medium');
        createButterfly('medium');
      }, 5000));

      timers.push(setTimeout(() => {
        createButterfly('medium');
        createButterfly('small');
      }, 7000));

      // PHASE 3: Magical Garden (7 - 12s)
      timers.push(setTimeout(() => {
        // Add remaining large butterflies
        createButterfly('large');
        createButterfly('large');
        // Fill up with mediums and smalls
        for (let i = 0; i < 4; i++) createButterfly('medium');
      }, 9000));

      timers.push(setTimeout(() => {
        for (let i = 0; i < 5; i++) createButterfly('small');
      }, 12000));

      // PHASE 4: Continuous Atmosphere
      timers.push(setTimeout(() => {
        // Continuous butterfly spawner
        spawnInterval = setInterval(() => {
          if (!isRunning) return;
          // Keep population up, spawning max 1 at a time
          if (butterflies.length < (isMobile ? 6 : 12)) {
            createButterfly();
          }
        }, 4000); // check every 4 seconds
      }, 13000));
    }

    function start() {
      if (isRunning || prefersReducedMotion) return;
      isRunning = true;
      
      // Hero Bubbles
      heroBubbleInterval = setInterval(() => {
        if (isRunning) createRainbowBubble(true);
      }, 2000);

      // General particles loop
      const particleLoop = () => {
        if (!isRunning) return;
        const rand = Math.random();
        if (rand > 0.6) createParticle("petal");
        else if (rand > 0.4) createParticle("flower");
        else if (rand > 0.2) createParticle("sparkle");
        setTimeout(particleLoop, getRandom(600, 1200));
      };
      particleLoop();

      // Begin the Cinematic Entrance
      startPhases();
    }

    function stop() {
      isRunning = false;
      timers.forEach(t => clearTimeout(t));
      timers = [];
      if (spawnInterval) clearInterval(spawnInterval);
      if (heroBubbleInterval) clearInterval(heroBubbleInterval);
    }

    // Tab visibility handling
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else if (container.classList.contains("active")) {
        // Restart cleanly if tab is re-opened
        container.innerHTML = "";
        butterflies = []; bubbles = []; particles = [];
        start();
      }
    });

    return { start, stop };
  })();
  
  window.FloralCelebration = FloralCelebration;

});



