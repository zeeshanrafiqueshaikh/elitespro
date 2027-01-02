(function () {
  "use strict";

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReducedMotion) {
    document.documentElement.classList.add("js-animate");
  }

  /* Mobile Navigation Drawer */
  var mobileMenuBtn = document.getElementById("mobileMenuBtn");
  var mobileDrawer = document.getElementById("mobileDrawer");
  var menuIconOpen = document.getElementById("menuIconOpen");
  var menuIconClose = document.getElementById("menuIconClose");
  var mobileLinks = document.querySelectorAll(".mobile-nav-link");

  function setDrawerState(isOpen) {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.classList.toggle("is-open", isOpen);
    mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    mobileMenuBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    if (menuIconOpen) menuIconOpen.style.display = isOpen ? "none" : "block";
    if (menuIconClose) menuIconClose.style.display = isOpen ? "block" : "none";
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", function () {
      setDrawerState(!mobileDrawer.classList.contains("is-open"));
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setDrawerState(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        setDrawerState(false);
        mobileMenuBtn.focus();
      }
    });
  }

  /* FAQ Accordion */
  var faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      var item = trigger.closest(".faq-item");
      var panelId = trigger.getAttribute("aria-controls");
      var panel = document.getElementById(panelId);
      var isExpanded = trigger.getAttribute("aria-expanded") === "true";

      trigger.setAttribute("aria-expanded", String(!isExpanded));
      if (item) item.setAttribute("data-open", String(!isExpanded));
      if (panel) panel.hidden = isExpanded;
    });
  });

  /* Contact Form: Prefill from URL Query Params + WhatsApp & Email Actions */
  var auditForm = document.getElementById("auditForm");
  if (auditForm) {
    var nameInput = document.getElementById("contactName");
    var emailInput = document.getElementById("contactEmail");
    var countryInput = document.getElementById("contactCountry");
    var industryInput = document.getElementById("contactIndustry");
    var messageInput = document.getElementById("contactMessage");
    var sendWaBtn = document.getElementById("sendWaBtn");
    var sendEmailBtn = document.getElementById("sendEmailBtn");
    var formFeedback = document.getElementById("formFeedback");

    /* Read optional ?industry= or ?service= query parameters */
    try {
      var params = new URLSearchParams(window.location.search);
      var preIndustry = params.get("industry");
      var preService = params.get("service");

      if (preIndustry && industryInput) {
        for (var i = 0; i < industryInput.options.length; i++) {
          if (industryInput.options[i].value === preIndustry) {
            industryInput.selectedIndex = i;
            break;
          }
        }
      }

      if (messageInput && !messageInput.value.trim()) {
        if (preIndustry && preService) {
          messageInput.value =
            "Hi ElitesPro, I run a business in " +
            preIndustry +
            " and want to explore " +
            preService +
            ".";
        } else if (preIndustry) {
          messageInput.value =
            "Hi ElitesPro, I run a business in " +
            preIndustry +
            " and would like a Free Automation Audit.";
        } else if (preService) {
          messageInput.value =
            "Hi ElitesPro, I would like to discuss " +
            preService +
            " for my business.";
        }
      }
    } catch (_) {}

    var fields = [
      {
        input: nameInput,
        error: document.getElementById("errName"),
        validate: function (val) {
          return val.trim().length >= 2;
        }
      },
      {
        input: emailInput,
        error: document.getElementById("errEmail"),
        validate: function (val) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
        }
      },
      {
        input: countryInput,
        error: document.getElementById("errCountry"),
        validate: function (val) {
          return val.trim() !== "";
        }
      },
      {
        input: industryInput,
        error: document.getElementById("errIndustry"),
        validate: function (val) {
          return val.trim() !== "";
        }
      },
      {
        input: messageInput,
        error: document.getElementById("errMessage"),
        validate: function (val) {
          return val.trim().length >= 5;
        }
      }
    ];

    fields.forEach(function (f) {
      if (!f.input) return;
      var evt = f.input.tagName === "SELECT" ? "change" : "input";
      f.input.addEventListener(evt, function () {
        if (f.validate(f.input.value)) {
          f.input.setAttribute("aria-invalid", "false");
          if (f.error) f.error.classList.remove("is-visible");
        }
      });
    });

    function validateAll() {
      var firstInvalid = null;
      fields.forEach(function (f) {
        if (!f.input) return;
        var valid = f.validate(f.input.value);
        f.input.setAttribute("aria-invalid", String(!valid));
        if (f.error) f.error.classList.toggle("is-visible", !valid);
        if (!valid && !firstInvalid) firstInvalid = f.input;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        if (formFeedback) formFeedback.classList.remove("is-visible");
        return false;
      }
      return true;
    }

    function buildPayloadText() {
      return [
        "Hello ElitesPro Consulting Services, I would like to request a Free Automation Audit.",
        "",
        "Name: " + nameInput.value.trim(),
        "Business Email: " + emailInput.value.trim(),
        "Country: " + countryInput.value.trim(),
        "Industry: " + industryInput.value.trim(),
        "Message: " + messageInput.value.trim()
      ].join("\n");
    }

    function showFeedback(prefixText, linkHref, linkLabel, openInNewTab) {
      if (!formFeedback) return;
      formFeedback.innerHTML = "";
      formFeedback.appendChild(document.createTextNode(prefixText));
      var a = document.createElement("a");
      a.href = linkHref;
      if (openInNewTab) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.textContent = linkLabel;
      formFeedback.appendChild(a);
      formFeedback.appendChild(document.createTextNode("."));
      formFeedback.classList.add("is-visible");
    }

    function handleWhatsAppSubmit() {
      if (!validateAll()) return;
      var waUrl = "https://wa.me/919209098975?text=" + encodeURIComponent(buildPayloadText());
      window.open(waUrl, "_blank", "noopener,noreferrer");
      showFeedback(
        "Your WhatsApp message is ready. If WhatsApp did not open automatically, ",
        waUrl,
        "click here to open WhatsApp now",
        true
      );
    }

    function handleEmailSubmit() {
      if (!validateAll()) return;
      var subject =
        "Free Automation Audit Request - " +
        industryInput.value.trim() +
        " (" +
        nameInput.value.trim() +
        ")";
      var mailtoUrl =
        "mailto:contact@elitespro.co.in?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(buildPayloadText());
      window.location.href = mailtoUrl;
      showFeedback(
        "Your email draft is ready. If your email app did not open automatically, ",
        mailtoUrl,
        "click here to open your email client",
        false
      );
    }

    auditForm.addEventListener("submit", function (e) {
      e.preventDefault();
      handleWhatsAppSubmit();
    });

    if (sendWaBtn) {
      sendWaBtn.addEventListener("click", function (e) {
        e.preventDefault();
        handleWhatsAppSubmit();
      });
    }

    if (sendEmailBtn) {
      sendEmailBtn.addEventListener("click", function (e) {
        e.preventDefault();
        handleEmailSubmit();
      });
    }
  }

  /* Scroll Reveal Observer */
  var revealElements = document.querySelectorAll(".reveal");
  if (!prefersReducedMotion && "IntersectionObserver" in window && revealElements.length > 0) {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
    );
    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealElements.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }
})();
