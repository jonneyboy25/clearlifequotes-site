(function () {
  "use strict";
  var income = document.getElementById("est-income");
  if (!income) return;
  var mortgage = document.getElementById("est-mortgage");
  var debts = document.getElementById("est-debts");
  var amountEl = document.getElementById("est-amount");
  var list = document.getElementById("est-breakdown");
  var cta = document.getElementById("est-cta");
  var fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  function num(el) {
    var n = parseInt(String(el.value).replace(/\D/g, ""), 10);
    return isNaN(n) ? 0 : n;
  }
  function group(el) {
    var n = String(el.value).replace(/\D/g, "");
    el.value = n ? Number(n).toLocaleString("en-US") : "";
  }
  function roundTo(n, step) { return Math.round(n / step) * step; }

  function update() {
    var inc = num(income), mort = num(mortgage), debt = num(debts);
    if (!inc) {
      amountEl.textContent = "Enter your income to see a starting estimate.";
      amountEl.classList.add("empty");
      list.hidden = true;
      cta.textContent = "Request free quotes";
      window.CLEARLIFE_ESTIMATE = 0;
      return;
    }
    var total = inc * 10 + mort + debt;
    var rounded = Math.max(roundTo(total, 10000), 10000);
    amountEl.textContent = "About " + fmt.format(rounded);
    amountEl.classList.remove("empty");
    document.getElementById("est-b-income").textContent = fmt.format(inc * 10);
    document.getElementById("est-b-mortgage").textContent = fmt.format(mort);
    document.getElementById("est-b-debts").textContent = fmt.format(debt);
    list.hidden = false;
    cta.textContent = "Request free quotes for about " + fmt.format(rounded);
    window.CLEARLIFE_ESTIMATE = rounded;
  }

  [income, mortgage, debts].forEach(function (el) {
    el.addEventListener("input", function () { group(el); update(); });
  });

  cta.addEventListener("click", function () {
    document.dispatchEvent(new CustomEvent("clearlife:estimate", { detail: { amount: window.CLEARLIFE_ESTIMATE || 0 } }));
  });
})();
