/* ==========================================================================
   Ahmed Janneh | Portfolio Interactive Script
   Plain vanilla JavaScript: zero dependencies, respects reduced motion.
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* -------------------- 1. Dynamic Footer Year -------------------- */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* -------------------- 2. Photo Slot Fallback -------------------- */
  // Shows the clean editorial placeholder until you place your real
  // photo inside images/hero-photo.jpg or images/about-photo.jpg.
  const photoImages = document.querySelectorAll(".portrait-img");
  photoImages.forEach((img) => {
    const frame = img.closest(".photo-frame");
    if (!frame) return;

    const markLoaded = () => {
      if (img.naturalWidth > 0) {
        frame.classList.add("has-photo");
        frame.classList.remove("is-missing");
      } else {
        frame.classList.add("is-missing");
        frame.classList.remove("has-photo");
      }
    };

    const markMissing = () => {
      frame.classList.add("is-missing");
      frame.classList.remove("has-photo");
    };

    img.addEventListener("load", markLoaded);
    img.addEventListener("error", markMissing);

    if (img.complete) {
      if (img.naturalWidth > 0) {
        markLoaded();
      } else {
        markMissing();
      }
    }
  });

  /* -------------------- 3. Calm Typing Effect (Hero) -------------------- */
  const typedEl = document.getElementById("typed-text");
  const phrases = [
    "curious about how things work",
    "calm problem solver",
    "team-first collaborator",
    "exploring software & multimedia"
  ];

  if (typedEl && !prefersReducedMotion) {
    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = false;

    const typeLoop = () => {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        typedEl.textContent = currentPhrase.slice(0, charIndex);
      } else {
        charIndex += 1;
        typedEl.textContent = currentPhrase.slice(0, charIndex);
      }

      let delay = isDeleting ? 32 : 58;

      if (!isDeleting && charIndex === currentPhrase.length) {
        delay = 2200; // Calm pause to read
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 360;
      }

      window.setTimeout(typeLoop, delay);
    };

    window.setTimeout(() => {
      isDeleting = true;
      typeLoop();
    }, 2400);
  }

  /* -------------------- 4. Mobile Navigation Toggle -------------------- */
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  const navLinks = document.querySelectorAll(".nav-link");

  const closeMenu = () => {
    if (!menuToggle || !siteNav) return;
    menuToggle.classList.remove("is-open");
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  };

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("is-open");
      menuToggle.classList.toggle("is-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }

  /* -------------------- 5. Scroll Progress, Header & Parallax -------------------- */
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  const parallaxItems = document.querySelectorAll("[data-parallax]");
  let ticking = false;

  const onScrollUpdate = () => {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle("scrolled", scrollY > 12);
    }

    if (progressBar) {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;
      progressBar.style.width = pct.toFixed(2) + "%";
    }

    if (!prefersReducedMotion) {
      parallaxItems.forEach((item) => {
        const speed = parseFloat(item.getAttribute("data-parallax") || "0");
        const offset = scrollY * speed;
        item.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }

    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(onScrollUpdate);
        ticking = true;
      }
    },
    { passive: true }
  );

  onScrollUpdate();

  /* -------------------- 6. Scroll Reveal (Intersection Observer) -------------------- */
  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("in-view"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* -------------------- 7. Active Section Highlight in Menu -------------------- */
  const sections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const matches = link.getAttribute("data-section") === id;
              link.classList.toggle("active", matches);
            });
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px"
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* -------------------- 8. Toast Helper -------------------- */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2800);
  };

  /* -------------------- 9. Copy Email Button -------------------- */
  const copyEmailBtn = document.getElementById("copy-email-btn");

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.getAttribute("data-email") || "";
      if (!email) return;

      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
          copied = true;
        }
      } catch (err) {
        copied = false;
      }

      if (!copied) {
        const tempInput = document.createElement("textarea");
        tempInput.value = email;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "absolute";
        tempInput.style.left = "-9999px";
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          copied = document.execCommand("copy");
        } catch (err) {
          copied = false;
        }
        document.body.removeChild(tempInput);
      }

      if (copied) {
        copyEmailBtn.textContent = "Copied!";
        showToast("Email copied to clipboard");
        window.setTimeout(() => {
          copyEmailBtn.textContent = "Copy";
        }, 2000);
      } else {
        showToast("Email: " + email);
      }
    });
  }

  /* -------------------- 10. "Say hello" Contact Form -------------------- */
  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = (document.getElementById("sender-name")?.value || "").trim();
      const email = (document.getElementById("sender-email")?.value || "").trim();
      const message = (
        document.getElementById("sender-message")?.value || ""
      ).trim();

      if (!name || !email || !message) {
        formFeedback.textContent = "Please fill in your name, email, and message.";
        formFeedback.className = "form-feedback error";
        return;
      }

      const subject = encodeURIComponent(`Hello from ${name} (Portfolio)`);
      const body = encodeURIComponent(
        `Hi Ahmed,\n\n${message}\n\nBest,\n${name}\n(${email})`
      );
      const mailtoUrl = `mailto:ahmedjanneh001@gmail.com?subject=${subject}&body=${body}`;

      formFeedback.textContent =
        "Thanks for reaching out! Opening your email app with your message ready.";
      formFeedback.className = "form-feedback success";
      showToast("Opening your email app...");

      window.location.href = mailtoUrl;
      contactForm.reset();
    });
  }

  /* -------------------- 11. Light / Dark Mode Switch -------------------- */
  const themeToggle = document.getElementById("theme-toggle");
  const rootEl = document.documentElement;
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');

  const getSavedTheme = () => {
    try {
      return window.localStorage.getItem("ahmed-portfolio-theme");
    } catch (err) {
      return null;
    }
  };

  const saveTheme = (theme) => {
    try {
      window.localStorage.setItem("ahmed-portfolio-theme", theme);
    } catch (err) {
      // Ignore storage restrictions
    }
  };

  const applyTheme = (theme, animate) => {
    if (animate && !prefersReducedMotion) {
      rootEl.classList.add("theme-transition");
      window.setTimeout(() => {
        rootEl.classList.remove("theme-transition");
      }, 480);
    }

    const isDark = theme === "dark";
    if (isDark) {
      rootEl.setAttribute("data-theme", "dark");
    } else {
      rootEl.removeAttribute("data-theme");
    }

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
      themeToggle.setAttribute(
        "title",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }

    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", isDark ? "#080D1A" : "#2563EB");
    }
  };

  const initialTheme =
    getSavedTheme() ||
    (window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light");

  applyTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme =
        rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme, true);
      saveTheme(nextTheme);
      showToast(
        nextTheme === "dark" ? "Dark mode enabled" : "Light mode enabled"
      );
    });
  }
})();
