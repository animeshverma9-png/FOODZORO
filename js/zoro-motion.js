/**
 * FoodZoro Motion Engine + Interactive Easter Eggs
 * Smooth 60fps scroll reveals, desktop micro-tilt, mobile tap feedback,
 * spark bursts, and 5 hidden FoodZoro Easter eggs.
 */
(function () {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  function spawnSparks(clientX, clientY, count = 6) {
    if (prefersReducedMotion) return;
    const icons = ["✨", "🍛", "🌶️", "⚡", "🍃", "⭐"];
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement("span");
      el.className = "zoro-spark-particle";
      el.textContent = icons[Math.floor(Math.random() * icons.length)];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const dist = 34 + Math.random() * 34;
      el.style.left = `${clientX}px`;
      el.style.top = `${clientY}px`;
      el.style.setProperty("--tx", `${Math.round(Math.cos(angle) * dist)}px`);
      el.style.setProperty("--ty", `${Math.round(Math.sin(angle) * dist - 12)}px`);
      el.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 90)}deg`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 700);
    }
  }

  function initScrollReveals() {
    const selectors = [
      ".poster-header-section",
      ".zoro-way-usp-box",
      ".poster-plan-card",
      ".usp-poster-tile",
      ".usp-bottom-cta",
      ".gateway-btn-card",
      ".gateway-flat-btn",
      ".gateway-trial-callout",
      ".routine-pitch-banner",
      ".routine-pillar-card",
      ".menu-poster-showcase",
      ".digital-menu-board",
      ".dmb-week-column",
      ".today-roster-box",
      ".roster-weekday-row",
      ".day-poster-card",
      ".calendar-cta-card",
      ".delivery-slot-showcase",
      ".event-card-wrapper",
      ".sticky-bill-card",
      ".no-repeat-usp-banner",
      ".pricing-logic-card",
      ".pl-equation-banner",
      ".pl-stat-tile",
      ".pl-vs-card",
      ".pl-tier-showcase",
      ".tier-logic-card",
      ".pricing-bottom-cta"
    ];

    const targets = Array.from(document.querySelectorAll(selectors.join(", ")));
    if (targets.length === 0 || prefersReducedMotion || !("IntersectionObserver" in window)) {
      return;
    }

    targets.forEach((el, idx) => {
      el.classList.add("zoro-reveal-ready");
      el.style.animationDelay = `${Math.min((idx % 4) * 75, 240)}ms`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("zoro-reveal-ready");
            entry.target.classList.add("zoro-reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((el) => observer.observe(el));

    // Watch dynamic view switches (e.g. toggling hidden classes)
    if ("MutationObserver" in window) {
      const mut = new MutationObserver(() => {
        targets.forEach((el) => {
          if (el.classList.contains("zoro-reveal-ready") && el.offsetParent !== null) {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 1.15) {
              el.classList.remove("zoro-reveal-ready");
              el.classList.add("zoro-reveal-visible");
              observer.unobserve(el);
            }
          }
        });
      });
      mut.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class"] });
    }

    // Safety fallback in case a dynamic hidden section becomes visible later
    setTimeout(() => {
      targets.forEach((el) => {
        if (el.classList.contains("zoro-reveal-ready") && el.offsetParent !== null) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 1.1) {
            el.classList.remove("zoro-reveal-ready");
            el.classList.add("zoro-reveal-visible");
          }
        }
      });
    }, 900);
  }

  function initDesktopTilt() {
    if (prefersReducedMotion || !hasFinePointer) return;
    const cards = document.querySelectorAll(".poster-plan-card, .gateway-btn-card, .metric-card");

    cards.forEach((card) => {
      card.classList.add("zoro-tilt-card");
      let rafId = null;

      card.addEventListener("mousemove", (e) => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          const rotateX = (-y * 4.5).toFixed(2);
          const rotateY = (x * 4.5).toFixed(2);
          card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
        });
      });

      card.addEventListener("mouseleave", () => {
        if (rafId) cancelAnimationFrame(rafId);
        card.style.transform = "";
      });
    });
  }

  function initInteractiveSparks() {
    if (prefersReducedMotion) return;

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest(
        ".btn-choose-plan, .primary-pill, .gateway-flat-btn.is-tiffin, .usp-circle-icon, .slot-pill-btn, .btn-customize-menu, .btn-fz-primary, .trial-zoro-mascot"
      );
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;
      spawnSparks(x, y, 6);
    });
  }

  // ========================================================================
  // FOODZORO EASTER EGGS
  // ========================================================================
  let secretToastTimer = null;

  function showSecretToast(htmlContent, durationMs = 5200) {
    let toast = document.getElementById("zoroSecretToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "zoroSecretToast";
      toast.className = "zoro-secret-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.innerHTML = htmlContent;
    toast.classList.add("show");
    clearTimeout(secretToastTimer);
    secretToastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, durationMs);
  }

  function triggerNinjaSlash() {
    if (!prefersReducedMotion) {
      const slash = document.createElement("div");
      slash.className = "zoro-slash-beam";
      document.body.appendChild(slash);
      setTimeout(() => slash.remove(), 600);
      spawnSparks(window.innerWidth / 2, window.innerHeight / 2, 14);
    }
    showSecretToast(
      `🥷 <strong>ZORO NINJA MODE UNLOCKED!</strong> Mention code <u>ZORONINJA</u> for a free surprise treat on your 2-Day Trial Box @ ₹199! <a href="https://wa.me/919810788986?text=Hi%20FoodZoro!%20I%20unlocked%20the%20secret%20ZORONINJA%20Easter%20Egg%20and%20want%20to%20book%20the%202-Day%20Trial%20Box%20%40%20%E2%82%B9199!" target="_blank">Claim on WhatsApp &rarr;</a>`,
      7500
    );
  }

  function triggerFeastRain() {
    if (!prefersReducedMotion) {
      const foods = ["🍛", "🫓", "🍚", "🥗", "🍲", "🌶️", "🥦", "✨"];
      for (let i = 0; i < 26; i += 1) {
        const drop = document.createElement("span");
        drop.className = "zoro-rain-item";
        drop.textContent = foods[Math.floor(Math.random() * foods.length)];
        drop.style.left = `${Math.round(Math.random() * 94 + 3)}vw`;
        drop.style.setProperty("--dur", `${(2.1 + Math.random() * 1.4).toFixed(2)}s`);
        drop.style.animationDelay = `${Math.round(Math.random() * 650)}ms`;
        document.body.appendChild(drop);
        setTimeout(() => drop.remove(), 4200);
      }
    }
    showSecretToast(
      `🎉 <strong>SECRET FEAST RAIN!</strong> 14 Days, 14 Unique Sabzis &amp; Dals — zero repeats!`,
      4500
    );
  }

  function showMascotPeek() {
    let peek = document.getElementById("zoroMascotPeek");
    if (!peek) {
      peek = document.createElement("div");
      peek.id = "zoroMascotPeek";
      peek.className = "zoro-mascot-peek";
      peek.innerHTML = `
        <div class="zoro-peek-bubble">
          <strong>🥷 Zoro Chef spotted you!</strong>
          Hungry? Ditch boring mess food — get 2 fresh pure-veg consecutive dinners @ ₹199!
          <div class="zoro-peek-actions">
            <a class="zoro-peek-cta" href="https://wa.me/919810788986?text=Hi%20FoodZoro!%20Zoro%20Mascot%20sent%20me%20%E2%80%94%20I%20want%20to%20book%20the%202-Day%20Trial%20Zoro%20Box%20%40%20%E2%82%B9199!" target="_blank">Try 2 Dinners @ ₹199</a>
            <button type="button" class="zoro-peek-close">Dismiss</button>
          </div>
        </div>
        <img src="images/zoro-character.svg" onerror="this.onerror=null; this.src='images/logo.jpeg';" alt="FoodZoro Mascot" class="zoro-peek-img" />
      `;
      document.body.appendChild(peek);
      peek.querySelector(".zoro-peek-close")?.addEventListener("click", () => {
        peek.classList.remove("show");
      });
    }
    peek.classList.add("show");
    setTimeout(() => peek.classList.remove("show"), 9000);
  }

  function initEasterEggs() {
    // 1. Console greeting for developers
    if (window.console && typeof console.log === "function") {
      console.log(
        "%c🍱 FOODZORO — 100% Pure Veg Kitchen %c Psst... Tap the logo 5x (or footer), type 'hungry' / 'zoro', or try the Konami Code!",
        "background:#C81E1E; color:#fff; font-weight:800; padding:4px 8px; border-radius:4px;",
        "color:#D95D1E; font-weight:700;"
      );
    }

    // 2. 5-Tap Secret: Navbar logo (when already on index) OR Footer bottom (any page)
    let tapCount = 0;
    let tapTimer = null;

    function handleSecretTap(e, shouldPreventDefault) {
      if (shouldPreventDefault) e.preventDefault();
      tapCount += 1;
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => {
        tapCount = 0;
      }, 2200);

      if (tapCount === 5) {
        tapCount = 0;
        triggerNinjaSlash();
      }
    }

    const path = window.location.pathname.toLowerCase();
    const isIndexPage = path === "/" || path.endsWith("/index.html") || path.endsWith("index.html");
    const navBrand = document.querySelector(".navbar .brand-logo");
    if (navBrand && isIndexPage) {
      navBrand.addEventListener("click", (e) => handleSecretTap(e, true));
    }

    const footerBottom = document.querySelector(".footer-bottom");
    if (footerBottom) {
      footerBottom.style.cursor = "pointer";
      footerBottom.addEventListener("click", (e) => handleSecretTap(e, false));
    }

    // 3. Konami Code (Desktop) + Long-Press on Announcement Strip (Mobile) -> Feast Rain
    const konamiSeq = [
      "ArrowUp",
      "ArrowUp",
      "ArrowDown",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
      "b",
      "a"
    ];
    let konamiIdx = 0;
    let typedBuffer = "";

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === konamiSeq[konamiIdx]) {
        konamiIdx += 1;
        if (konamiIdx === konamiSeq.length) {
          konamiIdx = 0;
          triggerFeastRain();
        }
      } else {
        konamiIdx = key === konamiSeq[0] ? 1 : 0;
      }

      // 4. Secret Typed Words: "zoro" or "hungry"
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-8);
        if (typedBuffer.endsWith("zoro") || typedBuffer.endsWith("hungry")) {
          typedBuffer = "";
          showMascotPeek();
        }
      }
    });

    // Mobile Long-Press (1s) on Announcement Strip -> Feast Rain
    const topStrip = document.querySelector(".announcement-strip-black");
    if (topStrip) {
      let pressTimer = null;
      const startPress = () => {
        clearTimeout(pressTimer);
        pressTimer = setTimeout(() => triggerFeastRain(), 950);
      };
      const cancelPress = () => clearTimeout(pressTimer);
      topStrip.addEventListener("touchstart", startPress, { passive: true });
      topStrip.addEventListener("touchend", cancelPress);
      topStrip.addEventListener("touchmove", cancelPress);
      topStrip.addEventListener("mousedown", startPress);
      topStrip.addEventListener("mouseup", cancelPress);
      topStrip.addEventListener("mouseleave", cancelPress);
    }

    // Triple-tap any USP icon on Mobile/Desktop -> Mascot Peek
    let uspTapCount = 0;
    let uspTapTimer = null;
    document.querySelectorAll(".usp-circle-icon").forEach((icon) => {
      icon.addEventListener("click", () => {
        uspTapCount += 1;
        clearTimeout(uspTapTimer);
        uspTapTimer = setTimeout(() => {
          uspTapCount = 0;
        }, 1400);
        if (uspTapCount === 3) {
          uspTapCount = 0;
          showMascotPeek();
        }
      });
    });

    // 5. Packages Page Ornament Secrets (Crown & Ninja Badge)
    document.querySelectorAll(".crown-ornament").forEach((crown) => {
      crown.addEventListener("click", (e) => {
        e.stopPropagation();
        const r = crown.getBoundingClientRect();
        spawnSparks(r.left + r.width / 2, r.top + r.height / 2, 10);
        showSecretToast(
          `👑 <strong>Royal Pick!</strong> Zoro Flex has a flat ₹500 OFF right now — Sabzi + Dal every single night!`
        );
      });
    });

    document.querySelectorAll(".ninja-badge-ornament").forEach((badge) => {
      badge.addEventListener("click", (e) => {
        e.stopPropagation();
        const r = badge.getBoundingClientRect();
        spawnSparks(r.left + r.width / 2, r.top + r.height / 2, 10);
        showSecretToast(
          `🥷 <strong>Ninja Gains!</strong> Daily Paneer, Soya &amp; Sprouts — engineered for serious energy!`
        );
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initScrollReveals();
    initDesktopTilt();
    initInteractiveSparks();
    initEasterEggs();
  });

  window.FoodZoroMotion = {
    spawnSparks,
    refreshReveals: initScrollReveals,
    triggerNinjaSlash,
    triggerFeastRain,
    showMascotPeek
  };
})();
