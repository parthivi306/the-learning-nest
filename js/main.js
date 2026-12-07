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
 * Validate the tuition inquiry form (10-digit phone 0-9, name checks, optional email),
 * build a pre-filled email link, and unlock the exact map pin only after submission.
 */
function initInquiryForm() {
  const form = document.getElementById("inquiry-form");
  const statusBox = document.getElementById("form-status");
  const summaryEl = document.getElementById("status-summary");
  const mailtoLink = document.getElementById("mailto-link");
  const resetBtn = document.getElementById("reset-form-btn");
  const phoneInput = document.getElementById("parent-phone");

  if (!form || !statusBox) return;

  const AREA_MAP_SRC =
    "https://www.google.com/maps?q=Yashoda+Nagar,+Kanpur,+Uttar+Pradesh+208011&z=14&output=embed";
  const EXACT_MAP_SRC =
    "https://www.google.com/maps?q=26.415454,80.330005&z=16&output=embed";
  const EXACT_GMAPS_URL = "https://maps.app.goo.gl/t39gVb6LL5ohVLNy9";
  const EXACT_AMAPS_URL =
    "https://maps.apple.com/?ll=26.415454,80.330005&q=The+Learning+Nest+Ratna+Maam+Classes";

  const requiredFields = [
    { id: "parent-name", label: "parent's name" },
    { id: "student-name", label: "student's name" },
    { id: "student-class", label: "class" },
    { id: "school-board", label: "school board" },
    { id: "preferred-slot", label: "preferred batch slot" },
    { id: "parent-phone", label: "10-digit mobile number" }
  ];

  // Keep phone field strictly numeric (0-9, max 10 digits) as the user types.
  if (phoneInput) {
    phoneInput.addEventListener("input", () => {
      phoneInput.value = phoneInput.value.replace(/[^0-9]/g, "").slice(0, 10);
    });
  }

  // Clear inline error highlight when a field is edited.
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

  const toggleExactMap = (unlock) => {
    const iframe = document.getElementById("tuition-map-iframe");
    const lockedActions = document.getElementById("map-locked-actions");
    const unlockedActions = document.getElementById("map-unlocked-actions");
    const privacyNote = document.getElementById("map-privacy-note");
    const exactGmapsBtn = document.getElementById("exact-gmaps-btn");
    const exactAmapsBtn = document.getElementById("exact-amaps-btn");
    const statusGmapsLink = document.getElementById("status-gmaps-link");

    if (unlock) {
      if (iframe) iframe.src = EXACT_MAP_SRC;
      if (lockedActions) lockedActions.hidden = true;
      if (unlockedActions) unlockedActions.hidden = false;
      if (exactGmapsBtn) exactGmapsBtn.href = EXACT_GMAPS_URL;
      if (exactAmapsBtn) exactAmapsBtn.href = EXACT_AMAPS_URL;
      if (statusGmapsLink) {
        statusGmapsLink.href = EXACT_GMAPS_URL;
        statusGmapsLink.target = "_blank";
        statusGmapsLink.rel = "noopener noreferrer";
        statusGmapsLink.textContent = "Open Exact Pin in Google Maps ↗";
      }
      if (privacyNote) {
        privacyNote.textContent =
          "Exact Location Unlocked: Thank you for submitting your query. The map pin and Google Maps / Apple Maps links below now point to the exact tuition home location.";
      }
    } else {
      if (iframe) iframe.src = AREA_MAP_SRC;
      if (lockedActions) lockedActions.hidden = false;
      if (unlockedActions) unlockedActions.hidden = true;
      if (privacyNote) {
        privacyNote.textContent =
          "Address Privacy Notice: For household safety, the exact house pin and Google Maps directions link stay hidden until you submit a tuition query in the form above.";
      }
    }
  };

  form.addEventListener("submit", async (event) => {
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

    // Strict 10-digit (0-9) mobile number check
    if (values["parent-phone"] && !/^[0-9]{10}$/.test(values["parent-phone"])) {
      markInvalid("parent-phone", "Please enter an exact 10-digit mobile number using digits 0–9 only.");
    }

    // Optional email check when provided
    const emailInput = document.getElementById("parent-email");
    const parentEmail = emailInput ? emailInput.value.trim() : "";
    if (parentEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(parentEmail)) {
      markInvalid("parent-email", "Please enter a valid email address (or leave it blank).");
    }

    if (firstInvalidId) {
      const firstEl = document.getElementById(firstInvalidId);
      if (firstEl) firstEl.focus();
      return;
    }

    const notes = document.getElementById("notes").value.trim() || "None";
    const emailLine = parentEmail ? `Parent Email: ${parentEmail}\n` : "";
    const subjectText = `Tuition Inquiry: ${values["student-name"]} (${values["student-class"]}, ${values["school-board"]})`;
    const plainMessage =
      `Hello Ratna Ma'am,\n\n` +
      `I would like to inquire about primary tuition at The Learning Nest.\n\n` +
      `Parent Name: ${values["parent-name"]}\n` +
      `Student Name: ${values["student-name"]}\n` +
      `Class: ${values["student-class"]}\n` +
      `Board: ${values["school-board"]}\n` +
      `Preferred Slot: ${values["preferred-slot"]}\n` +
      `Parent Mobile: ${values["parent-phone"]}\n` +
      emailLine +
      `Additional Notes: ${notes}\n\n` +
      `Please confirm slot availability and monthly fee details.\nThank you!`;

    mailtoLink.href = `mailto:ratnagupta67262@gmail.com?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(plainMessage)}`;
    mailtoLink.hidden = true;

    const submitBtn = document.getElementById("submit-btn");
    const statusTitle = document.getElementById("status-title");
    const originalBtnText = submitBtn ? submitBtn.textContent : "Submit Tuition Request";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending Request...";
    }

    let delivered = false;
    let activationNeeded = false;

    try {
      const response = await fetch("https://formsubmit.co/ajax/ratnagupta67262@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          _subject: subjectText,
          _template: "table",
          "Parent Name": values["parent-name"],
          "Student Name": values["student-name"],
          Class: values["student-class"],
          Board: values["school-board"],
          "Preferred Slot": values["preferred-slot"],
          "Parent Mobile": values["parent-phone"],
          "Parent Email": parentEmail || "Not provided",
          Notes: notes
        })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && (data.success === true || data.success === "true")) {
        delivered = true;
      } else if (String(data.message || "").toLowerCase().includes("activat")) {
        activationNeeded = true;
      }
    } catch {
      delivered = false;
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }

    if (delivered) {
      if (statusTitle) statusTitle.textContent = "Request Sent to Ratna Ma’am!";
      summaryEl.textContent =
        `Thank you, ${values["parent-name"]}! Your inquiry for ${values["student-name"]} (${values["student-class"]}, ` +
        `${values["school-board"]}, ${values["preferred-slot"]}) has been sent directly to ratnagupta67262@gmail.com.`;
    } else if (activationNeeded) {
      if (statusTitle) statusTitle.textContent = "1-Time Email Activation Required";
      summaryEl.textContent =
        `FormSubmit sent an activation link to ratnagupta67262@gmail.com. Once you click "Activate Form" in that email, ` +
        `all future submissions deliver automatically. You can also send this inquiry immediately via your email app below:`;
      mailtoLink.hidden = false;
    } else {
      if (statusTitle) statusTitle.textContent = "Send via Email App (Backup)";
      summaryEl.textContent =
        `Thank you, ${values["parent-name"]}! Direct online delivery could not be reached from this preview. Click below ` +
        `to send your pre-filled inquiry to ratnagupta67262@gmail.com:`;
      mailtoLink.hidden = false;
    }

    form.hidden = true;
    statusBox.classList.add("visible");
    toggleExactMap(true);
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      clearErrors();
      mailtoLink.hidden = true;
      statusBox.classList.remove("visible");
      form.hidden = false;
      toggleExactMap(false);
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
 * Copy landmark, email, or formatted request text to clipboard with instant feedback.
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
