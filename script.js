(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const menuOpenBtn = document.getElementById("menu-toggle");
  const menuCloseBtn = document.getElementById("mobile-drawer-close");

  const contactDrawer = document.getElementById("contact-drawer");
  const contactOpenBtns = document.querySelectorAll("[data-open-contact]");
  const contactCloseBtn = document.getElementById("contact-drawer-close");

  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  // Sticky header hairline border on scroll (deferred to rAF to avoid initial reflow)
  const syncHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        syncHeaderScroll();
        scrollTicking = false;
      });
    },
    { passive: true }
  );

  // Generic accessible drawer controller
  const setupDrawer = (drawer, openTriggers, closeBtn) => {
    if (!drawer) return { close: () => {} };
    const backdrop = drawer.querySelector("[data-drawer-backdrop]");
    let lastFocused = null;

    const open = (trigger) => {
      lastFocused = trigger || document.activeElement;
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (trigger && trigger.hasAttribute("aria-expanded")) {
        trigger.setAttribute("aria-expanded", "true");
      }
      if (closeBtn) closeBtn.focus();
    };

    const close = () => {
      if (!drawer.classList.contains("is-open")) return;
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      openTriggers.forEach((btn) => {
        if (btn && btn.hasAttribute("aria-expanded")) {
          btn.setAttribute("aria-expanded", "false");
        }
      });
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    openTriggers.forEach((btn) => {
      if (!btn) return;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        open(btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    if (backdrop) backdrop.addEventListener("click", close);

    drawer.querySelectorAll("a[href]").forEach((link) => {
      link.addEventListener("click", close);
    });

    return { open, close };
  };

  const mobileCtrl = setupDrawer(mobileDrawer, [menuOpenBtn], menuCloseBtn);
  const contactCtrl = setupDrawer(contactDrawer, Array.from(contactOpenBtns), contactCloseBtn);

  // Close open drawers with Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      mobileCtrl.close();
      contactCtrl.close();
    }
  });

  // One-click email copy
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.getAttribute("data-email") || "amanojha965@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        if (copyFeedback) copyFeedback.textContent = "Copied!";
        copyEmailBtn.textContent = "COPIED";
      } catch {
        if (copyFeedback) copyFeedback.textContent = email;
      }
      setTimeout(() => {
        copyEmailBtn.textContent = "COPY EMAIL";
        if (copyFeedback) copyFeedback.textContent = "";
      }, 2200);
    });
  }

  // Inquiry form -> structured mailto dispatch
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (contactForm.querySelector("#cf-name")?.value || "").trim();
      const email = (contactForm.querySelector("#cf-email")?.value || "").trim();
      const scope = (contactForm.querySelector("#cf-scope")?.value || "Full-Stack Project").trim();
      const msg = (contactForm.querySelector("#cf-message")?.value || "").trim();

      if (!name || !email || !msg) {
        if (formStatus) formStatus.textContent = "Please complete your name, email, and project brief.";
        return;
      }

      const subject = encodeURIComponent(`[Portfolio Inquiry] ${scope} — ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\nScope: ${scope}\n\n${msg}`);
      window.location.href = `mailto:amanojha965@gmail.com?subject=${subject}&body=${body}`;
      if (formStatus) {
        formStatus.textContent = "Opening your email client to send directly to amanojha965@gmail.com.";
      }
      contactForm.reset();
    });
  }

  // Homepage section scroll spy for active nav underline (initialized lazily on first scroll)
  const spyLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
  if (spyLinks.length > 0 && "IntersectionObserver" in window) {
    let spyStarted = false;
    const initSpy = () => {
      if (spyStarted) return;
      spyStarted = true;
      const setActive = (id) => {
        spyLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("data-section") === id));
      };

      const sectionEls = spyLinks
        .map((l) => document.getElementById(l.getAttribute("data-section")))
        .filter(Boolean);

      const io = new IntersectionObserver(
        (entries) => {
          if (window.scrollY < 160) {
            setActive("home");
            return;
          }
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActive(entry.target.id);
            }
          });
        },
        { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
      );

      sectionEls.forEach((sec) => io.observe(sec));
      window.addEventListener(
        "scroll",
        () => {
          if (window.scrollY < 120) setActive("home");
        },
        { passive: true }
      );
    };

    window.addEventListener("scroll", initSpy, { once: true, passive: true });
  }

  // Filter buttons (Projects Archive & Blog Index)
  const filterBtns = document.querySelectorAll("[data-filter]");
  const filterItems = document.querySelectorAll("[data-category]");
  if (filterBtns.length && filterItems.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        filterItems.forEach((item) => {
          const cats = (item.getAttribute("data-category") || "").split(",");
          const show = target === "all" || cats.includes(target);
          item.hidden = !show;
        });
      });
    });
  }
})();
