/* =====================================================================
   Metaspaces — shared interactions
   - Sticky navbar shadow on scroll
   - Mobile menu toggle
   - FAQ accordion
   - Scroll-reveal animations (IntersectionObserver)
   - Lead form validation (client-side, no backend) + WhatsApp handoff
   - Footer year stamp
   ===================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------ Sticky navbar */
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------ Mobile menu */
  var toggle = document.querySelector(".nav__toggle");
  var drawer = document.querySelector(".mobile-menu");
  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      toggle.classList.toggle("open", open);
      document.body.classList.toggle("no-scroll", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    // close on link click
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        drawer.classList.remove("open");
        toggle.classList.remove("open");
        document.body.classList.remove("no-scroll");
      });
    });
  }

  /* ------------------------------------------------ FAQ accordion */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      // optional: close siblings within the same .faq group
      var group = item.closest(".faq");
      if (group) {
        group.querySelectorAll(".faq-item.open").forEach(function (other) {
          if (other !== item) {
            other.classList.remove("open");
            var oa = other.querySelector(".faq-a");
            if (oa) oa.style.maxHeight = null;
            other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
          }
        });
      }
      item.classList.toggle("open", !isOpen);
      q.setAttribute("aria-expanded", !isOpen ? "true" : "false");
      a.style.maxHeight = !isOpen ? a.scrollHeight + "px" : null;
    });
  });

  /* ------------------------------------------------ Scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ------------------------------------------------ Form validation */
  var WHATSAPP = "918618008947"; // country code + number

  function setError(field, on) {
    field.classList.toggle("invalid", on);
  }

  function validateField(input) {
    var field = input.closest(".field");
    if (!field) return true;
    var val = (input.value || "").trim();
    var ok = true;
    if (input.hasAttribute("required") && !val) ok = false;
    if (ok && input.type === "email" && val) {
      ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    }
    if (ok && (input.name === "phone" || input.type === "tel") && val) {
      ok = /^[0-9+\-\s()]{7,15}$/.test(val);
    }
    setError(field, !ok);
    return ok;
  }

  document.querySelectorAll("form[data-lead-form]").forEach(function (form) {
    var inputs = form.querySelectorAll("input, select, textarea");
    inputs.forEach(function (input) {
      input.addEventListener("blur", function () { validateField(input); });
      input.addEventListener("input", function () {
        if (input.closest(".field").classList.contains("invalid")) validateField(input);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var allOk = true;
      inputs.forEach(function (input) {
        if (!validateField(input)) allOk = false;
      });
      if (!allOk) {
        var firstBad = form.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
        if (firstBad) firstBad.focus();
        return;
      }

      // Build a WhatsApp message from the form data (no backend needed)
      var data = {};
      inputs.forEach(function (input) {
        if (input.name && input.value) data[input.name] = input.value.trim();
      });
      var lines = ["Hello Metaspaces, I'd like a free interior consultation.", ""];
      if (data.name) lines.push("Name: " + data.name);
      if (data.phone) lines.push("Phone: " + data.phone);
      if (data.email) lines.push("Email: " + data.email);
      if (data.location) lines.push("Location: " + data.location);
      if (data.property) lines.push("Property: " + data.property);
      if (data.service) lines.push("Service: " + data.service);
      if (data.budget) lines.push("Budget: " + data.budget);
      if (data.message) lines.push("Message: " + data.message);

      // Show success state
      var success = form.querySelector(".form-success");
      if (success) {
        success.classList.add("show");
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      form.reset();

      // Open WhatsApp with prefilled enquiry in a new tab
      var url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });
  });

  /* ------------------------------------------------ Hero slider */
  (function heroSlider() {
    var slider = document.getElementById("heroSlider");
    if (!slider) return;
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
    if (slides.length < 2) return;
    var dotsWrap = slider.querySelector(".hero-dots");
    var prev = slider.querySelector(".hero-arrow--prev");
    var next = slider.querySelector(".hero-arrow--next");
    var idx = 0, timer = null, INTERVAL = 5500;

    // build dots
    var dots = slides.map(function (_, i) {
      var b = document.createElement("button");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "Go to slide " + (i + 1));
      if (i === 0) b.classList.add("is-active");
      b.addEventListener("click", function () { go(i); restart(); });
      dotsWrap.appendChild(b);
      return b;
    });

    function go(n) {
      slides[idx].classList.remove("is-active");
      dots[idx].classList.remove("is-active");
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add("is-active");
      dots[idx].classList.add("is-active");
    }
    function nextSlide() { go(idx + 1); }
    function start() { timer = setInterval(nextSlide, INTERVAL); }
    function stop() { clearInterval(timer); }
    function restart() { stop(); start(); }

    if (next) next.addEventListener("click", function () { go(idx + 1); restart(); });
    if (prev) prev.addEventListener("click", function () { go(idx - 1); restart(); });

    // pause on hover / when tab hidden
    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", start);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else restart();
    });

    // basic touch swipe
    var x0 = null;
    slider.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    slider.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) go(idx + (dx < 0 ? 1 : -1));
      x0 = null; start();
    });

    start();
  })();

  /* ------------------------------------------------ Year stamp */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ------------------------------------------------ Active nav link */
  var path = (location.pathname.split("/").pop() || "index.html");
  document.querySelectorAll(".nav__links a, .mobile-menu a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === path) a.classList.add("active");
  });
})();
