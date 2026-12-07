/* ==========================================================================
   The Learning Nest — Interactive UI Scripts
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initClassTabs();
  initSubjectFilter();
  initBoardGuide();
  initFaqAccordion();
  initSlotPrefill();
  initCopyButtons();
  initInquiryForm();
});

/**
 * Toggle mobile navigation drawer cleanly with accessible aria state.
 */
function initMobileNav() {
  const toggleBtn = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-menu");
  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      toggleBtn.setAttribute("aria-expanded", "false");
    });
  });
}

/**
 * Interactive Class Level Explorer tabs on the homepage.
 */
function initClassTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");
  if (!tabButtons.length) return;

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-tab");

      tabButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });

      tabPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
      });

      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
    });
  });
}

/**
 * Expand/collapse FAQ items on the Classes & Rules page.
 */
function initFaqAccordion() {
  const faqQuestions = document.querySelectorAll(".faq-question");
  if (!faqQuestions.length) return;

  faqQuestions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });
}

/**
 * Pre-select batch slot on contact.html when arriving from courses.html?slot=...
 */
function initSlotPrefill() {
  const slotSelect = document.getElementById("preferred-slot");
  if (!slotSelect) return;

  const params = new URLSearchParams(window.location.search);
  const requestedSlot = params.get("slot");
  if (!requestedSlot) return;

  const matchingOption = Array.from(slotSelect.options).find(
    (opt) => opt.value === requestedSlot
  );
  if (matchingOption) {
    slotSelect.value = requestedSlot;
  }
}

/**
 * Validate inquiry form (10-digit phone 0-9, name checks, required parent email),
 * prepare FormSubmit auto-reply receipt for the parent's email, and handle ?submitted=1 return.
 */
function initInquiryForm() {
  const form = document.getElementById("inquiry-form");
  const statusBox = document.getElementById("form-status");
  const summaryEl = document.getElementById("status-summary");
  const resetBtn = document.getElementById("reset-form-btn");
  const phoneInput = document.getElementById("parent-phone");

  if (!form || !statusBox) return;

  // Show confirmation state when returning from FormSubmit (_next=?submitted=1)
  const params = new URLSearchParams(window.location.search);
  if (params.get("submitted") === "1") {
    let savedSummary = "";
    try {
      savedSummary = sessionStorage.getItem("tln_last_inquiry") || "";
      sessionStorage.removeItem("tln_last_inquiry");
    } catch {
      savedSummary = "";
    }
    summaryEl.textContent =
      savedSummary ||
      "Thank you! Your tuition inquiry has been sent to Mrs. Ratna Gupta, and a confirmation email with your details has been sent to your email address.";
    form.hidden = true;
    statusBox.classList.add("visible");
  }

  const requiredFields = [
    { id: "parent-name", label: "parent's name" },
    { id: "student-name", label: "student's name" },
    { id: "student-class", label: "class" },
    { id: "school-board", label: "school board" },
    { id: "preferred-slot", label: "preferred batch slot" },
    { id: "parent-phone", label: "10-digit mobile number" },
    { id: "parent-email", label: "email address" }
  ];

  // Keep mobile number strictly digits 0-9 (max 10)
  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      phoneInput.value = phoneInput.value.replace(/[^0-9]/g, "").slice(0, 10);
    });
  }

  // Clear field errors on edit
  form.querySelectorAll("input, select, textarea").forEach((field) => {
    const clearFieldError = () => {
      field.classList.remove("input-error");
      const err = form.querySelector(`[data-error-for="${field.id}"]`);
      if (err) err.textContent = "";
    };
    field.addEventListener("input", clearFieldError);
    field.addEventListener("change", clearFieldError);
  });

  const setFieldError = (id, message) => {
    const input = document.getElementById(id);
    const errorEl = form.querySelector(`[data-error-for="${id}"]`);
    if (input) input.classList.add("input-error");
    if (errorEl) errorEl.textContent = message;
  };

  const clearErrors = () => {
    form.querySelectorAll(".error-msg").forEach((el) => {
      el.textContent = "";
    });
    form.querySelectorAll(".input-error").forEach((el) => {
      el.classList.remove("input-error");
    });
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();

    let firstInvalidId = null;
    const values = {};

    const markInvalid = (id, msg) => {
      if (!firstInvalidId) firstInvalidId = id;
      setFieldError(id, msg);
    };

    requiredFields.forEach(({ id, label }) => {
      const input = document.getElementById(id);
      const value = input ? input.value.trim() : "";
      values[id] = value;

      if (!value) {
        markInvalid(id, `Please enter/select ${label}.`);
      }
    });

    const namePattern = /^[A-Za-z.\s]{2,60}$/;
    if (values["parent-name"] && !namePattern.test(values["parent-name"])) {
      markInvalid("parent-name", "Please enter a valid name using letters only (min 2 characters).");
    }
    if (values["student-name"] && !namePattern.test(values["student-name"])) {
      markInvalid("student-name", "Please enter a valid student name using letters only (min 2 characters).");
    }

    if (values["parent-phone"] && !/^[0-9]{10}$/.test(values["parent-phone"])) {
      markInvalid("parent-phone", "Please enter an exact 10-digit mobile number using digits 0–9 only.");
    }

    if (values["parent-email"] && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values["parent-email"])) {
      markInvalid("parent-email", "Please enter a valid email address so we can send your confirmation receipt.");
    }

    if (firstInvalidId) {
      const firstEl = document.getElementById(firstInvalidId);
      if (firstEl) firstEl.focus();
      return;
    }

    const notes = document.getElementById("notes").value.trim() || "None";
    const subjectInput = document.getElementById("form-subject");
    const autoresponseInput = document.getElementById("form-autoresponse");

    if (subjectInput) {
      subjectInput.value = `Tuition Inquiry: ${values["student-name"]} (${values["student-class"]}, ${values["school-board"]})`;
    }
    if (autoresponseInput) {
      autoresponseInput.value =
        `Hello ${values["parent-name"]},\n\n` +
        `Your tuition request has been sent to The Learning Nest (Ratna Ma'am's Classes).\n\n` +
        `Submitted Details:\n` +
        `- Student: ${values["student-name"]} (${values["student-class"]}, ${values["school-board"]})\n` +
        `- Preferred Slot: ${values["preferred-slot"]}\n` +
        `- Mobile Number: ${values["parent-phone"]}\n` +
        `- Notes: ${notes}\n\n` +
        `Mrs. Ratna Gupta will contact you shortly with monthly fee details and the exact home address near Maheshwar Park, Yashoda Nagar, Kanpur.\n\n` +
        `Warm regards,\nThe Learning Nest — Ratna Ma'am's Classes`;
    }

    try {
      sessionStorage.setItem(
        "tln_last_inquiry",
        `Thank you, ${values["parent-name"]}! Your request for ${values["student-name"]} (${values["student-class"]}, ${values["school-board"]}, ${values["preferred-slot"]}) has been sent to Ratna Ma'am, and a confirmation email has been sent to ${values["parent-email"]}.`
      );
    } catch {
      // Ignore storage failures in private browsing
    }

    const submitBtn = document.getElementById("submit-btn");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Submitting Request...";
    }

    form.submit();
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      clearErrors();
      statusBox.classList.remove("visible");
      form.hidden = false;
      if (window.history.replaceState) {
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    });
  }
}

/**
 * Filter subject cards on courses.html by category.
 */
function initSubjectFilter() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const subjectCards = document.querySelectorAll(".subject-card");
  if (!filterBtns.length || !subjectCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter");
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      subjectCards.forEach((card) => {
        const matches = selected === "all" || card.getAttribute("data-category") === selected;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });
}

/**
 * Switch school board guidance panels (CBSE / ICSE / UP Board) on courses.html.
 */
function initBoardGuide() {
  const boardTabs = document.querySelectorAll(".board-tab");
  const boardPanels = document.querySelectorAll(".board-panel");
  if (!boardTabs.length) return;

  boardTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("data-board");
      boardTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });
      boardPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
      });
    });
  });
}

/**
 * Copy email to clipboard with instant feedback.
 */
function initCopyButtons() {
  document.addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-copy-text]");
    if (!btn) return;
    const text = btn.getAttribute("data-copy-text");
    if (!text) return;

    const originalLabel = btn.textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "Copied!";
    } catch {
      btn.textContent = "Copy manually";
    }
    setTimeout(() => {
      btn.textContent = originalLabel;
    }, 1800);
  });
}
