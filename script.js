/* ============================================================
   ThemeSync — JavaScript
   Features : Toggle, LocalStorage persistence, System detect,
              Stats counter, Toast notifications, Scroll FX
   ============================================================ */

(function () {
  "use strict";

  // ─── DOM References ───────────────────────────────────────
  const html            = document.documentElement;
  const toggleBtn       = document.getElementById("theme-toggle-btn");
  const heroToggleBtn   = document.getElementById("hero-toggle-btn");
  const heroBtnIcon     = document.getElementById("hero-btn-icon");
  const storageValue    = document.getElementById("storage-value");
  const switchCount     = document.getElementById("switch-count");
  const currentDisplay  = document.getElementById("current-theme-display");
  const systemPref      = document.getElementById("system-pref");
  const footerThemeName = document.getElementById("footer-theme-name");
  const toast           = document.getElementById("toast");
  const toastMsg        = document.getElementById("toast-msg");
  const toastIcon       = document.getElementById("toast-icon");
  const hamburger       = document.getElementById("hamburger");
  const navLinks        = document.getElementById("nav-links");

  // ─── State ────────────────────────────────────────────────
  let switchCounter = parseInt(localStorage.getItem("switch-count") || "0", 10);
  let toastTimer    = null;

  // ─── Detect system preference ─────────────────────────────
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  function getSystemTheme() {
    return prefersDark.matches ? "dark" : "light";
  }

  // ─── Get stored or system theme ───────────────────────────
  function getInitialTheme() {
    const saved = localStorage.getItem("theme");
    return saved || getSystemTheme();
  }

  // ─── Apply theme ──────────────────────────────────────────
  function applyTheme(theme, fromToggle = false) {
    html.setAttribute("data-theme", theme);

    // Update hero button
    if (theme === "dark") {
      heroBtnIcon.textContent  = "🌞";
      heroToggleBtn.childNodes[heroToggleBtn.childNodes.length - 1].textContent = " Switch to Light";
    } else {
      heroBtnIcon.textContent  = "🌙";
      heroToggleBtn.childNodes[heroToggleBtn.childNodes.length - 1].textContent = " Switch to Dark";
    }

    // Update hero button text properly
    updateHeroBtnText(theme);

    // Update storage indicator
    if (storageValue) {
      storageValue.textContent = theme === "dark" ? "Dark Mode" : "Light Mode";
    }

    // Update footer
    if (footerThemeName) {
      footerThemeName.textContent = theme === "dark" ? "Dark Mode 🌙" : "Light Mode 🌞";
    }

    // Update stats card
    if (currentDisplay) {
      currentDisplay.textContent = theme === "dark" ? "Dark" : "Light";
    }

    // Show toast on manual toggle
    if (fromToggle) {
      switchCounter++;
      localStorage.setItem("switch-count", switchCounter);
      updateCounter();
      showToast(theme);
    } else {
      updateCounter();
    }
  }

  function updateHeroBtnText(theme) {
    if (!heroToggleBtn) return;
    heroToggleBtn.innerHTML =
      `<span class="btn-icon" id="hero-btn-icon">${theme === "dark" ? "🌞" : "🌙"}</span>
       Switch to ${theme === "dark" ? "Light" : "Dark"}`;
    // Re-assign since we replaced innerHTML
    heroToggleBtn.onclick = handleToggle;
  }

  function updateCounter() {
    if (switchCount) {
      switchCount.textContent = switchCounter;
    }
  }

  // ─── Toggle handler ───────────────────────────────────────
  function handleToggle() {
    const current = html.getAttribute("data-theme") || "light";
    const next    = current === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    applyTheme(next, true);
  }

  // ─── Toast ────────────────────────────────────────────────
  function showToast(theme) {
    if (!toast) return;
    if (toastTimer) clearTimeout(toastTimer);

    toastMsg.textContent  = theme === "dark" ? "Dark mode saved! 💾" : "Light mode saved! 💾";
    toastIcon.textContent = theme === "dark" ? "🌙" : "🌞";

    toast.classList.add("show");
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
  }

  // ─── System theme display ─────────────────────────────────
  if (systemPref) {
    systemPref.textContent = getSystemTheme() === "dark" ? "Dark" : "Light";
  }

  // ─── Listen for system theme changes ──────────────────────
  prefersDark.addEventListener("change", (e) => {
    const hasSaved = localStorage.getItem("theme");
    if (!hasSaved) {
      applyTheme(e.matches ? "dark" : "light");
    }
    if (systemPref) {
      systemPref.textContent = e.matches ? "Dark" : "Light";
    }
  });

  // ─── Event Listeners ──────────────────────────────────────
  if (toggleBtn) {
    toggleBtn.addEventListener("click", handleToggle);
    toggleBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleToggle();
      }
    });
  }

  if (heroToggleBtn) {
    heroToggleBtn.addEventListener("click", handleToggle);
  }

  // ─── Hamburger ────────────────────────────────────────────
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      const isOpen = navLinks.classList.contains("open");
      hamburger.setAttribute("aria-expanded", isOpen);
    });

    document.addEventListener("click", (e) => {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove("open");
      }
    });
  }

  // ─── Active nav link on scroll ────────────────────────────
  const sections  = document.querySelectorAll("section[id]");
  const navAnchors = document.querySelectorAll(".nav-link");

  function updateActiveLink() {
    const scrollY = window.scrollY + 100;
    sections.forEach((section) => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute("id");
      if (scrollY >= top && scrollY < top + height) {
        navAnchors.forEach((a) => {
          a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
        });
      }
    });
  }

  window.addEventListener("scroll", updateActiveLink, { passive: true });

  // ─── Navbar shadow on scroll ──────────────────────────────
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", () => {
    if (navbar) {
      navbar.style.boxShadow = window.scrollY > 20
        ? "0 4px 30px rgba(0,0,0,0.15)"
        : "";
    }
  }, { passive: true });

  // ─── Intersection Observer — Feature Cards ────────────────
  const featureCards = document.querySelectorAll(".feature-card");

  const cardObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.add("animate-in");
          }, parseInt(delay, 10));
          cardObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  featureCards.forEach((card) => cardObserver.observe(card));

  // ─── INIT ─────────────────────────────────────────────────
  const initialTheme = getInitialTheme();
  applyTheme(initialTheme, false);

})();
