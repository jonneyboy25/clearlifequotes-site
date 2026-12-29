(function () {
  "use strict";

  var CONSENT_TEXT =
    'By checking this box and clicking “Request Free Quotes,” I provide my express written consent for ClearLife Quotes and its marketing partners, including independently licensed insurance agents, to contact me at the phone number and email address I provided about life insurance quotes and related information. I understand this contact may include telephone calls, text messages (SMS/MMS), and emails, and may be made using an automatic telephone dialing system, a prerecorded or artificial voice, or manual dialing, even if my number is on a federal or state Do Not Call registry. Consent is not a condition of requesting a quote. I can revoke consent at any time by replying STOP to a text or by contacting the party that reached me. Message and data rates may apply. I also agree to the Privacy Policy and Terms of Use.';

  var AMOUNTS = {
    term: [
      ["100000", "$100,000"],
      ["250000", "$250,000"],
      ["500000", "$500,000"],
      ["750000", "$750,000"],
      ["1000000", "$1,000,000"],
      ["2000000", "$2,000,000+"]
    ],
    "final-expense": [
      ["5000", "$5,000"],
      ["10000", "$10,000"],
      ["15000", "$15,000"],
      ["20000", "$20,000"],
      ["25000", "$25,000"],
      ["35000", "$35,000+"]
    ],
    "mortgage-protection": [
      ["50000", "$50,000"],
      ["100000", "$100,000"],
      ["150000", "$150,000"],
      ["200000", "$200,000"],
      ["300000", "$300,000"],
      ["500000", "$500,000+"]
    ]
  };

  var form = document.getElementById("quote-form");
  if (!form) return;

  var consentLabel = document.getElementById("consent-text");
  if (consentLabel) consentLabel.textContent = CONSENT_TEXT;

  var steps = Array.prototype.slice.call(form.querySelectorAll(".step"));
  var progressBtns = Array.prototype.slice.call(document.querySelectorAll(".form-progress button"));
  var errorEl = document.getElementById("form-error");
  var current = 0;

  function showError(msg) {
    if (!errorEl) return;
    if (msg) {
      errorEl.textContent = msg;
      errorEl.classList.add("show");
    } else {
      errorEl.textContent = "";
      errorEl.classList.remove("show");
    }
  }

  function setStep(i, quiet) {
    current = i;
    steps.forEach(function (step, idx) {
      step.classList.toggle("active", idx === i);
    });
    progressBtns.forEach(function (btn, idx) {
      btn.setAttribute("aria-current", idx === i ? "step" : "false");
      btn.classList.toggle("is-done", idx < i);
    });
    showError("");
    var heading = steps[i] && steps[i].querySelector(".step-title");
    if (heading && !quiet) heading.focus({ preventScroll: true });
  }

  function checkedValue(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function fieldValue(name) {
    var el = form.elements[name];
    return el && typeof el.value === "string" ? el.value.trim() : "";
  }

  function validZip(z) {
    return /^\d{5}$/.test(z);
  }

  function validEmail(e) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  }

  function validPhone(p) {
    var digits = p.replace(/\D/g, "");
    if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.slice(1);
    return digits.length === 10;
  }

  function formatPhone(p) {
    var digits = p.replace(/\D/g, "");
    if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.slice(1);
    if (digits.length !== 10) return p;
    return "(" + digits.slice(0, 3) + ") " + digits.slice(3, 6) + "-" + digits.slice(6);
  }

  var estimate = 0;
  var estimateNote = document.getElementById("estimate-note");
  var money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  function applyEstimate() {
    if (!estimate) return;
    if (estimateNote) {
      estimateNote.textContent = "Your estimate: about " + money.format(estimate) + ". We\u2019ll preselect the closest term amount; you can change it.";
      estimateNote.classList.add("show");
    }
    if (current === 2) renderAmounts(checkedValue("coverageType"));
  }

  document.addEventListener("clearlife:estimate", function (e) {
    estimate = (e.detail && e.detail.amount) || 0;
    applyEstimate();
  });

  function preselectNearest(opts) {
    var best = null, gap = Infinity;
    opts.forEach(function (pair) {
      var d = Math.abs(parseInt(pair[0], 10) - estimate);
      if (d < gap) { gap = d; best = pair[0]; }
    });
    var el = best && document.getElementById("amount-" + best);
    if (el) el.checked = true;
  }

  function renderAmounts(type) {
    var grid = document.getElementById("amount-grid");
    if (!grid) return;
    var opts = AMOUNTS[type] || AMOUNTS.term;
    grid.innerHTML = opts
      .map(function (pair, idx) {
        var id = "amount-" + pair[0];
        return (
          '<div class="choice">' +
          '<input type="radio" name="coverageAmountChoice" id="' +
          id +
          '" value="' +
          pair[0] +
          '"' +
          (idx === 0 ? "" : "") +
          " required>" +
          '<label for="' +
          id +
          '"><strong>' +
          pair[1] +
          "</strong></label></div>"
        );
      })
      .join("");
    if (estimate && type === "term") preselectNearest(opts);
  }

  function validateStep(i) {
    if (i === 0) {
      if (!checkedValue("coverageType")) return "Please choose a coverage type.";
      return "";
    }
    if (i === 1) {
      if (!checkedValue("ageRange")) return "Please select an age range.";
      if (!validZip(fieldValue("zip"))) return "Please enter a 5-digit U.S. ZIP code.";
      if (!checkedValue("tobacco")) return "Please tell us whether you use tobacco.";
      return "";
    }
    if (i === 2) {
      if (!checkedValue("coverageAmountChoice")) return "Please choose a coverage amount.";
      return "";
    }
    if (i === 3) {
      if (!fieldValue("firstName") || !fieldValue("lastName")) {
        return "Please enter your first and last name.";
      }
      if (!validPhone(fieldValue("phone"))) {
        return "Please enter a valid 10-digit U.S. phone number.";
      }
      if (!validEmail(fieldValue("email"))) return "Please enter a valid email address.";
      if (!checkedValue("bestTime")) return "Please choose the best time to call.";
      var box = form.elements.consent;
      if (!box || !box.checked) {
        return "Please check the consent box if you want a licensed agent to contact you about quotes.";
      }
      return "";
    }
    return "";
  }

  form.querySelectorAll('input[name="coverageType"]').forEach(function (input) {
    input.addEventListener("change", function () {
      renderAmounts(input.value);
    });
  });

  var phoneInput = form.elements.phone;
  if (phoneInput) {
    phoneInput.addEventListener("blur", function () {
      if (validPhone(phoneInput.value)) phoneInput.value = formatPhone(phoneInput.value);
    });
  }

  form.addEventListener("click", function (e) {
    var next = e.target.closest("[data-next]");
    var back = e.target.closest("[data-back]");
    if (next) {
      e.preventDefault();
      var err = validateStep(current);
      if (err) {
        showError(err);
        return;
      }
      if (current === 0) renderAmounts(checkedValue("coverageType"));
      if (current < steps.length - 1) setStep(current + 1);
    }
    if (back) {
      e.preventDefault();
      if (current > 0) setStep(current - 1);
    }
  });

  progressBtns.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      if (idx <= current) setStep(idx);
    });
  });

  function payload() {
    var now = new Date();
    var typeLabels = {
      term: "Term life",
      "final-expense": "Final expense",
      "mortgage-protection": "Mortgage protection"
    };
    var type = checkedValue("coverageType");
    var amountEl = form.querySelector('input[name="coverageAmountChoice"]:checked');
    var amountLabel = amountEl && amountEl.parentNode.querySelector("strong")
      ? amountEl.parentNode.querySelector("strong").textContent
      : checkedValue("coverageAmountChoice");

    return {
      coverageType: type,
      coverageTypeLabel: typeLabels[type] || type,
      ageRange: checkedValue("ageRange"),
      zip: fieldValue("zip"),
      tobacco: checkedValue("tobacco"),
      coverageAmount: checkedValue("coverageAmountChoice"),
      coverageAmountLabel: amountLabel,
      firstName: fieldValue("firstName"),
      lastName: fieldValue("lastName"),
      phone: formatPhone(fieldValue("phone")),
      email: fieldValue("email"),
      bestTime: checkedValue("bestTime"),
      consentGiven: true,
      consentText: CONSENT_TEXT,
      consentTimestamp: now.toISOString(),
      submittedAt: now.toISOString(),
      timezone: "America/New_York",
      pageUrl: window.location.href,
      referrer: document.referrer || "",
      userAgent: navigator.userAgent || "",
      source: "clearlifequotes-web"
    };
  }


  function syncHidden(data) {
    Object.keys(data).forEach(function (key) {
      var el = form.querySelector('input[type="hidden"][name="' + key + '"]');
      if (el) el.value = data[key] == null ? "" : String(data[key]);
    });
  }

  form.addEventListener("submit", function (e) {
    var err = validateStep(3);
    if (err) {
      e.preventDefault();
      showError(err);
      return;
    }

    var data = payload();
    syncHidden(data);
    // Keep the confirmation page reachable while the domain switches to HTTPS.
    if (form.elements._next && window.location.hostname === "clearlifequotes.com") {
      form.elements._next.value = window.location.origin + "/thanks.html";
    }
    form.elements.phone.value = data.phone;
    if (form.elements["bot-field"].value) {
      form.elements._honey.value = form.elements["bot-field"].value;
    }

    var submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
    }
  });

  setStep(0, true);
})();
