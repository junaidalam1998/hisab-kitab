/**
 * Hisab Kitab — Core Financial Calculation Engine & Reactive UI Controller
 * Pure Vanilla ES6+ JavaScript (Zero Build Tools, Zero External Dependencies)
 */

(() => {
  "use strict";

  // ==========================================================================
  // 1. PURE FINANCIAL CALCULATION ENGINE
  // ==========================================================================

  /**
   * Calculates Bangladesh Bank annual Excise Duty based on peak account balance.
   * @param {number} peakBalance - Maximum BDT balance reached in the account
   * @param {number} months - Tenure in months
   * @returns {{ annualDuty: number, yearsCharged: number, totalDuty: number }}
   */
  function calculateExciseDuty(peakBalance, months) {
    const balance = Math.max(0, Number(peakBalance) || 0);
    const tenureMonths = Math.max(1, Number(months) || 1);

    let annualDuty = 0;
    if (balance <= 100000) {
      annualDuty = 0;
    } else if (balance <= 500000) {
      annualDuty = 150;
    } else if (balance <= 1000000) {
      annualDuty = 500;
    } else if (balance <= 5000000) {
      annualDuty = 3000;
    } else if (balance <= 10000000) {
      annualDuty = 5000;
    } else {
      annualDuty = 15000;
    }

    const yearsCharged = Math.max(1, Math.ceil(tenureMonths / 12));
    return {
      annualDuty,
      yearsCharged,
      totalDuty: annualDuty * yearsCharged
    };
  }

  /**
   * Calculates Bank Fixed Deposit Receipt (FDR) returns after NBR AIT & Excise Duty.
   */
  function calculateFDR(principal, annualRate, months, hasTin) {
    const p = Math.max(0, Number(principal) || 0);
    const rate = Math.max(0, Number(annualRate) || 0);
    const m = Math.max(1, Number(months) || 1);

    const gross = p * (rate / 100) * (m / 12);
    const aitRate = hasTin ? 0.10 : 0.15;
    const ait = gross * aitRate;
    const exciseObj = calculateExciseDuty(p + gross, m);
    const excise = exciseObj.totalDuty;
    const netProfit = gross - ait - excise;
    const netMaturity = p + netProfit;

    return {
      principal: p,
      annualRate: rate,
      months: m,
      gross,
      aitRate,
      ait,
      annualExcise: exciseObj.annualDuty,
      excise,
      netProfit,
      netMaturity
    };
  }

  /**
   * Calculates Monthly Deposit Pension Scheme (DPS) returns with monthly compounding.
   */
  function calculateDPS(monthlyDeposit, annualRate, months, hasTin) {
    const pmt = Math.max(0, Number(monthlyDeposit) || 0);
    const rate = Math.max(0, Number(annualRate) || 0);
    const m = Math.max(1, Number(months) || 1);

    const totalDeposited = pmt * m;
    const r = rate / 100 / 12;

    let maturityGross = totalDeposited;
    if (r > 0) {
      maturityGross = pmt * (((Math.pow(1 + r, m) - 1) / r) * (1 + r));
    }

    const grossProfit = Math.max(0, maturityGross - totalDeposited);
    const aitRate = hasTin ? 0.10 : 0.15;
    const ait = grossProfit * aitRate;
    const exciseObj = calculateExciseDuty(maturityGross, m);
    const excise = exciseObj.totalDuty;
    const netMaturity = maturityGross - ait - excise;
    const netProfit = netMaturity - totalDeposited;

    return {
      monthlyDeposit: pmt,
      annualRate: rate,
      months: m,
      totalDeposited,
      maturityGross,
      grossProfit,
      aitRate,
      ait,
      excise,
      netProfit,
      netMaturity
    };
  }

  /**
   * Calculates Bangladesh Bank Treasury Bill (T-Bill) net yield (Zero Excise Duty).
   */
  function calculateTBill(principal, annualYield, days, hasTin) {
    const p = Math.max(0, Number(principal) || 0);
    const y = Math.max(0, Number(annualYield) || 0);
    const d = Math.max(1, Number(days) || 91);

    const gross = p * (y / 100) * (d / 365);
    const aitRate = hasTin ? 0.10 : 0.15;
    const ait = gross * aitRate;
    const excise = 0;
    const netProfit = gross - ait;
    const netMaturity = p + netProfit;

    return {
      principal: p,
      annualYield: y,
      days: d,
      gross,
      aitRate,
      ait,
      excise,
      netProfit,
      netMaturity
    };
  }

  /**
   * Calculates National Savings Directorate (NSD) Shanchaypatra tiered returns.
   * Incorporates NBR 5% AIT rule for <= 5 Lakh BDT cumulative investment and 10% above 5 Lakh.
   */
  function calculateShanchaypatra(principal, months, schemeData) {
    const p = Math.max(0, Number(principal) || 0);
    const m = Math.max(1, Number(months) || 36);
    const tiers = (schemeData && schemeData.tiers) || [
      { maxPrincipal: 1500000, rate: 11.28 },
      { maxPrincipal: 3000000, rate: 10.30 },
      { maxPrincipal: Infinity, rate: 9.30 }
    ];

    let appliedRate = tiers[tiers.length - 1].rate;
    let tierLabel = "Tier 3 (> 30L)";
    for (let i = 0; i < tiers.length; i++) {
      if (p <= tiers[i].maxPrincipal) {
        appliedRate = tiers[i].rate;
        tierLabel = i === 0 ? "Tier 1 (<= 15L)" : i === 1 ? "Tier 2 (15L–30L)" : "Tier 3 (> 30L)";
        break;
      }
    }

    const gross = p * (appliedRate / 100) * (m / 12);
    const aitRate = p <= 500000 ? 0.05 : 0.10;
    const ait = gross * aitRate;
    const excise = 0;
    const netProfit = gross - ait;
    const netMaturity = p + netProfit;

    return {
      principal: p,
      months: m,
      appliedRate,
      tierLabel,
      gross,
      aitRate,
      ait,
      excise,
      netProfit,
      netMaturity
    };
  }

  /**
   * Calculates Reducing-Balance Retail Loan EMI, Upfront Fee + 15% VAT, and Schedules.
   */
  function calculateLoan(amount, annualRate, years, feePercent) {
    const p = Math.max(0, Number(amount) || 0);
    const rate = Math.max(0, Number(annualRate) || 0);
    const yrs = Math.max(1, Math.min(25, Number(years) || 1));
    const feePct = Math.max(0, Number(feePercent) || 0);

    const totalMonths = yrs * 12;
    const monthlyRate = rate / 100 / 12;

    let emi = 0;
    if (monthlyRate === 0) {
      emi = p / totalMonths;
    } else {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      emi = (p * monthlyRate * factor) / (factor - 1);
    }

    const fee = p * (feePct / 100);
    const vat = fee * 0.15;
    const totalUpfront = fee + vat;
    const netDisbursed = Math.max(0, p - totalUpfront);

    const monthlySchedule = [];
    const yearlySchedule = [];

    let balance = p;
    let totalInterest = 0;

    let yrOpening = p;
    let yrEmi = 0;
    let yrPrincipal = 0;
    let yrInterest = 0;

    for (let m = 1; m <= totalMonths; m++) {
      const openingBalance = balance;
      const interestPaid = monthlyRate > 0 ? openingBalance * monthlyRate : 0;
      let principalPaid = emi - interestPaid;

      // Prevent floating-point residual on final installment
      if (m === totalMonths || principalPaid > openingBalance) {
        principalPaid = openingBalance;
      }

      const actualEmi = principalPaid + interestPaid;
      const closingBalance = Math.max(0, openingBalance - principalPaid);

      totalInterest += interestPaid;
      balance = closingBalance;

      monthlySchedule.push({
        period: m,
        label: `Month ${m}`,
        openingBalance,
        emi: actualEmi,
        principalPaid,
        interestPaid,
        closingBalance
      });

      yrEmi += actualEmi;
      yrPrincipal += principalPaid;
      yrInterest += interestPaid;

      if (m % 12 === 0 || m === totalMonths) {
        const yearNum = Math.ceil(m / 12);
        yearlySchedule.push({
          period: yearNum,
          label: `Year ${yearNum}`,
          openingBalance: yrOpening,
          emi: yrEmi,
          principalPaid: yrPrincipal,
          interestPaid: yrInterest,
          closingBalance
        });
        yrOpening = closingBalance;
        yrEmi = 0;
        yrPrincipal = 0;
        yrInterest = 0;
      }
    }

    const totalPayment = p + totalInterest;

    return {
      amount: p,
      annualRate: rate,
      years: yrs,
      totalMonths,
      emi,
      totalInterest,
      totalPayment,
      feePercent: feePct,
      fee,
      vat,
      totalUpfront,
      netDisbursed,
      monthlySchedule,
      yearlySchedule
    };
  }

  // ==========================================================================
  // 2. FORMATTERS, CSV EXPORT & PURE SVG CHART RENDERER
  // ==========================================================================

  const bdtFormatter = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0
  });

  function formatBDT(amount) {
    const val = Math.round(Number(amount) || 0);
    if (val < 0) {
      return `-৳ ${bdtFormatter.format(Math.abs(val))}`;
    }
    return `৳ ${bdtFormatter.format(val)}`;
  }

  function formatCompactWords(amount) {
    const val = Number(amount) || 0;
    if (val >= 10000000) {
      return `${(val / 10000000).toFixed(2)} Crore`;
    }
    if (val >= 100000) {
      return `${(val / 100000).toFixed(2)} Lakh`;
    }
    if (val >= 1000) {
      return `${(val / 1000).toFixed(1)}K BDT`;
    }
    return `${val} BDT`;
  }

  function formatTenureLabel(months) {
    const m = Number(months);
    if (m < 12) return `${m} Months`;
    const yrs = m / 12;
    return yrs === 1 ? "1 Year (12M)" : `${yrs} Years (${m}M)`;
  }

  function clampNumber(val, min, max, fallback) {
    if (val === "" || val === null || val === undefined) return fallback;
    const parsed = Number(val);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Exports Amortization Schedule array to downloadable .csv file in the browser.
   */
  function exportAmortizationCSV(schedule, loanMeta) {
    if (!Array.isArray(schedule) || schedule.length === 0) return;

    const headers = [
      "Period",
      "Opening Balance (BDT)",
      "EMI Paid (BDT)",
      "Principal Repaid (BDT)",
      "Interest Paid (BDT)",
      "Closing Balance (BDT)"
    ];

    const rows = schedule.map((row) => [
      `"${row.label}"`,
      Math.round(row.openingBalance),
      Math.round(row.emi),
      Math.round(row.principalPaid),
      Math.round(row.interestPaid),
      Math.round(row.closingBalance)
    ]);

    const metaComment = [
      `"Hisab Kitab Loan Amortization Schedule"`,
      `"Type: ${loanMeta.type.toUpperCase()} | Principal: BDT ${Math.round(loanMeta.amount)} | Rate: ${loanMeta.rate}% | Tenure: ${loanMeta.years} Years | Monthly EMI: BDT ${Math.round(loanMeta.emi)}"`,
      ""
    ];

    const csvContent =
      metaComment.join("\n") +
      headers.join(",") +
      "\n" +
      rows.map((r) => r.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `hisab-kitab-${loanMeta.type}-loan-${loanMeta.years}yr-amortization.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Renders a pure SVG Donut Chart for Principal vs. Interest vs. Upfront Fees.
   */
  function renderLoanDonutSVG(principal, totalInterest, upfrontFees) {
    const p = Math.max(0, principal);
    const i = Math.max(0, totalInterest);
    const f = Math.max(0, upfrontFees);
    const total = p + i + f || 1;

    const radius = 58;
    const circumference = 2 * Math.PI * radius;

    const pLen = (p / total) * circumference;
    const iLen = (i / total) * circumference;
    const fLen = (f / total) * circumference;

    const pOffset = 0;
    const iOffset = -pLen;
    const fOffset = -(pLen + iLen);

    const principalShare = Math.round((p / (p + i || 1)) * 100);

    return `
      <svg viewBox="0 0 160 160" role="img" aria-label="Principal ${principalShare}% versus Interest ${100 - principalShare}%">
        <circle cx="80" cy="80" r="${radius}" fill="none" stroke="#F0F2F5" stroke-width="20"></circle>
        <!-- Principal Arc (Navy #001F3F) -->
        <circle
          cx="80"
          cy="80"
          r="${radius}"
          fill="none"
          stroke="#001F3F"
          stroke-width="20"
          stroke-dasharray="${pLen.toFixed(2)} ${circumference.toFixed(2)}"
          stroke-dashoffset="${pOffset.toFixed(2)}"
          transform="rotate(-90 80 80)"
        ></circle>
        <!-- Interest Arc (Gold #FFD700) -->
        <circle
          cx="80"
          cy="80"
          r="${radius}"
          fill="none"
          stroke="#FFD700"
          stroke-width="20"
          stroke-dasharray="${iLen.toFixed(2)} ${circumference.toFixed(2)}"
          stroke-dashoffset="${iOffset.toFixed(2)}"
          transform="rotate(-90 80 80)"
        ></circle>
        <!-- Upfront Fees Arc (Silver #C0C0C0) -->
        <circle
          cx="80"
          cy="80"
          r="${radius}"
          fill="none"
          stroke="#C0C0C0"
          stroke-width="20"
          stroke-dasharray="${fLen.toFixed(2)} ${circumference.toFixed(2)}"
          stroke-dashoffset="${fOffset.toFixed(2)}"
          transform="rotate(-90 80 80)"
        ></circle>
        <text x="80" y="76" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="18" font-weight="700" fill="#001F3F">${principalShare}%</text>
        <text x="80" y="94" text-anchor="middle" font-family="-apple-system, sans-serif" font-size="10" font-weight="600" fill="#4A5568">PRINCIPAL</text>
      </svg>
    `;
  }

  // ==========================================================================
  // 3. CENTRAL REACTIVE STATE & URL SEARCH PARAMS SYNC
  // ==========================================================================

  const VALID_TABS = ["invest", "loan", "rates"];
  const VALID_MODES = ["lumpsum", "dps"];
  const VALID_LS_TENURES = [3, 6, 12, 36, 60];
  const VALID_DPS_TENURES = [12, 36, 60, 120];
  const VALID_LOAN_TYPES = ["personal", "home", "car"];

  const state = {
    tab: "invest",
    mode: "lumpsum",
    // Tab 1A: Lump-Sum
    lsPrincipal: 500000,
    lsMonths: 12,
    lsHasTin: true,
    lsSortKey: "netProfit",
    lsSortDir: "desc",
    // Tab 1B: Monthly DPS
    dpsMonthly: 5000,
    dpsMonths: 60,
    dpsRate: 9.50,
    dpsHasTin: true,
    // Tab 2: Loan EMI
    loanType: "personal",
    loanBank: "custom",
    loanAmount: 500000,
    loanYears: 5,
    loanRate: 13.50,
    loanFee: 0.50,
    amortView: "yearly", // "yearly" | "monthly"
    amortCollapsed: false,
    // Tab 3: Directory
    dirSearch: "",
    dirFilter: "all"
  };

  function hydrateStateFromURL() {
    const params = new URLSearchParams(window.location.search);

    const tab = params.get("tab");
    if (VALID_TABS.includes(tab)) state.tab = tab;

    const mode = params.get("mode");
    if (VALID_MODES.includes(mode)) state.mode = mode;

    if (params.has("p")) {
      state.lsPrincipal = clampNumber(params.get("p"), 10000, 50000000, 500000);
    }
    if (params.has("tm")) {
      const m = Number(params.get("tm"));
      if (VALID_LS_TENURES.includes(m)) state.lsMonths = m;
    }
    if (params.has("tin")) {
      state.lsHasTin = params.get("tin") !== "0";
    }

    if (params.has("dm")) {
      state.dpsMonthly = clampNumber(params.get("dm"), 500, 500000, 5000);
    }
    if (params.has("dtm")) {
      const m = Number(params.get("dtm"));
      if (VALID_DPS_TENURES.includes(m)) state.dpsMonths = m;
    }
    if (params.has("dr")) {
      state.dpsRate = clampNumber(params.get("dr"), 1, 20, 9.50);
    }
    if (params.has("dtin")) {
      state.dpsHasTin = params.get("dtin") !== "0";
    }

    const lt = params.get("lt");
    if (VALID_LOAN_TYPES.includes(lt)) state.loanType = lt;

    const lb = params.get("lb");
    if (lb && (lb === "custom" || BD_RATES.banks.some((b) => b.id === lb))) {
      state.loanBank = lb;
    }

    if (params.has("la")) {
      state.loanAmount = clampNumber(params.get("la"), 50000, 50000000, 500000);
    }
    if (params.has("ly")) {
      state.loanYears = Math.round(clampNumber(params.get("ly"), 1, 25, 5));
    }
    if (params.has("lr")) {
      state.loanRate = clampNumber(params.get("lr"), 1, 25, 13.50);
    }
    if (params.has("lf")) {
      state.loanFee = clampNumber(params.get("lf"), 0, 5, 0.50);
    }

    const df = params.get("df");
    if (["all", "fdr", "dps", "govt", "loans"].includes(df)) {
      state.dirFilter = df;
    }
  }

  function syncURLWithState() {
    const params = new URLSearchParams();
    params.set("tab", state.tab);

    if (state.tab === "invest") {
      params.set("mode", state.mode);
      if (state.mode === "lumpsum") {
        params.set("p", String(state.lsPrincipal));
        params.set("tm", String(state.lsMonths));
        params.set("tin", state.lsHasTin ? "1" : "0");
      } else {
        params.set("dm", String(state.dpsMonthly));
        params.set("dtm", String(state.dpsMonths));
        params.set("dr", String(state.dpsRate));
        params.set("dtin", state.dpsHasTin ? "1" : "0");
      }
    } else if (state.tab === "loan") {
      params.set("lt", state.loanType);
      params.set("lb", state.loanBank);
      params.set("la", String(state.loanAmount));
      params.set("ly", String(state.loanYears));
      params.set("lr", String(state.loanRate));
      params.set("lf", String(state.loanFee));
    } else if (state.tab === "rates") {
      if (state.dirFilter !== "all") {
        params.set("df", state.dirFilter);
      }
    }

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", newUrl);
  }

  // ==========================================================================
  // 4. DOM RENDERING FUNCTIONS
  // ==========================================================================

  let toastTimer = null;
  function showToast(message) {
    const toastEl = document.getElementById("app-toast");
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function syncControlValuesFromState() {
    // Tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const isActive = btn.dataset.tab === state.tab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
      btn.setAttribute("tabindex", isActive ? "0" : "-1");
    });

    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `panel-${state.tab}`);
    });

    // Mode A / Mode B
    const isLumpSum = state.mode === "lumpsum";
    document.getElementById("mode-btn-lumpsum").classList.toggle("active", isLumpSum);
    document.getElementById("mode-btn-lumpsum").setAttribute("aria-pressed", String(isLumpSum));
    document.getElementById("mode-btn-dps").classList.toggle("active", !isLumpSum);
    document.getElementById("mode-btn-dps").setAttribute("aria-pressed", String(!isLumpSum));

    document.getElementById("invest-lumpsum-view").classList.toggle("hidden", !isLumpSum);
    document.getElementById("invest-dps-view").classList.toggle("hidden", isLumpSum);

    // Tab 1A Controls
    const lsPrincipalInput = document.getElementById("ls-principal");
    if (document.activeElement !== lsPrincipalInput) {
      lsPrincipalInput.value = state.lsPrincipal;
    }
    document.getElementById("ls-principal-slider").value = Math.min(10000000, state.lsPrincipal);
    document.getElementById("ls-principal-words").textContent = formatCompactWords(state.lsPrincipal);
    document.getElementById("ls-tenure-label").textContent = formatTenureLabel(state.lsMonths);
    document.getElementById("ls-has-tin").checked = state.lsHasTin;
    document.getElementById("ls-tin-desc").textContent = state.lsHasTin
      ? "10% AIT active (Valid e-TIN / PSR)"
      : "15% AIT active (No e-TIN penalty)";

    document.querySelectorAll("#ls-principal-pills .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.val) === state.lsPrincipal);
    });
    document.querySelectorAll("#ls-tenure-pills .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.months) === state.lsMonths);
    });

    // Tab 1B Controls
    const dpsMonthlyInput = document.getElementById("dps-monthly");
    if (document.activeElement !== dpsMonthlyInput) {
      dpsMonthlyInput.value = state.dpsMonthly;
    }
    document.getElementById("dps-monthly-slider").value = Math.min(100000, state.dpsMonthly);
    document.getElementById("dps-monthly-badge").textContent = `${formatBDT(state.dpsMonthly)} / mo`;
    document.getElementById("dps-tenure-label").textContent = formatTenureLabel(state.dpsMonths);

    const dpsRateInput = document.getElementById("dps-rate");
    if (document.activeElement !== dpsRateInput) {
      dpsRateInput.value = state.dpsRate;
    }
    document.getElementById("dps-has-tin").checked = state.dpsHasTin;
    document.getElementById("dps-tin-desc").textContent = state.dpsHasTin
      ? "10% AIT deducted at maturity"
      : "15% AIT deducted (No e-TIN)";

    document.querySelectorAll("#dps-monthly-pills .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.val) === state.dpsMonthly);
    });
    document.querySelectorAll("#dps-tenure-pills .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.months) === state.dpsMonths);
    });

    // Tab 2 Controls
    document.getElementById("loan-type").value = state.loanType;
    document.getElementById("loan-bank-preset").value = state.loanBank;

    const loanAmtInput = document.getElementById("loan-amount");
    if (document.activeElement !== loanAmtInput) {
      loanAmtInput.value = state.loanAmount;
    }
    document.getElementById("loan-amount-slider").value = Math.min(15000000, state.loanAmount);
    document.getElementById("loan-amount-words").textContent = formatCompactWords(state.loanAmount);

    const loanYearsInput = document.getElementById("loan-years");
    if (document.activeElement !== loanYearsInput) {
      loanYearsInput.value = state.loanYears;
    }
    document.getElementById("loan-years-slider").value = state.loanYears;
    document.getElementById("loan-months-label").textContent = `${state.loanYears * 12} Months`;

    const loanRateInput = document.getElementById("loan-rate");
    if (document.activeElement !== loanRateInput) {
      loanRateInput.value = state.loanRate;
    }

    const loanFeeInput = document.getElementById("loan-fee");
    if (document.activeElement !== loanFeeInput) {
      loanFeeInput.value = state.loanFee;
    }

    document.querySelectorAll("#loan-amount-pills .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.val) === state.loanAmount);
    });

    // Tab 3 Controls
    document.querySelectorAll("#directory-filter-pills .pill-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === state.dirFilter);
    });
  }

  /**
   * Renders Tab 1 Mode A: Lump-Sum Comparator (FDR vs. T-Bill vs. Shanchaypatra).
   */
  function renderLumpSumView() {
    const { lsPrincipal, lsMonths, lsHasTin, lsSortKey, lsSortDir } = state;
    const tenureKey = String(lsMonths);

    // Compute FDR for all 10 banks
    const bankRows = BD_RATES.banks.map((bank) => {
      const rate = bank.fdr[tenureKey] || 0;
      const calc = calculateFDR(lsPrincipal, rate, lsMonths, lsHasTin);
      return {
        id: bank.id,
        name: bank.name,
        shortName: bank.shortName,
        category: bank.category,
        isIslamic: bank.isIslamic,
        rate,
        gross: calc.gross,
        ait: calc.ait,
        excise: calc.excise,
        annualExcise: calc.annualExcise,
        netProfit: calc.netProfit,
        netMaturity: calc.netMaturity
      };
    });

    // Identify Best Bank FDR
    const bestBank = [...bankRows].sort((a, b) => b.netProfit - a.netProfit)[0];

    // Identify T-Bill for 3M, 6M, 1Y
    const matchingTBill = BD_RATES.treasuryBills.find((t) => t.tenorMonths === lsMonths);
    const tbillResult = matchingTBill
      ? calculateTBill(lsPrincipal, matchingTBill.annualYield, matchingTBill.days, lsHasTin)
      : null;

    // Identify Shanchaypatra for 3Y & 5Y
    const isShanchayEligible = lsMonths >= 36;
    const spScheme = BD_RATES.shanchaypatra.schemes[1]; // 5-Year Bangladesh Shanchaypatra (open to all citizens)
    const spResult = isShanchayEligible
      ? calculateShanchaypatra(lsPrincipal, lsMonths, spScheme)
      : null;

    // Determine Highest Net Take-Home Winner
    const candidates = [
      { key: "fdr", net: bestBank ? bestBank.netProfit : -Infinity }
    ];
    if (tbillResult) candidates.push({ key: "tbill", net: tbillResult.netProfit });
    if (spResult) candidates.push({ key: "sp", net: spResult.netProfit });

    candidates.sort((a, b) => b.net - a.net);
    const winnerKey = candidates[0].key;

    // Render 3 Comparison Cards
    const cardsContainer = document.getElementById("ls-winner-cards");
    const fdrCardHTML = `
      <article class="compare-card ${winnerKey === "fdr" ? "is-winner" : ""}">
        <div>
          <div class="compare-top">
            <div>
              <div class="instrument-label">Best Bank FDR</div>
              <div class="instrument-sub">${escapeHTML(bestBank.shortName)} @ ${bestBank.rate.toFixed(2)}%</div>
            </div>
            ${
              winnerKey === "fdr"
                ? `<span class="badge badge-winner">Highest Net</span>`
                : `<span class="badge badge-neutral">Bank Deposit</span>`
            }
          </div>
          <div class="net-figure-block">
            <div class="net-figure-caption">Net Take-Home Profit</div>
            <div class="net-figure-value">${formatBDT(bestBank.netProfit)}</div>
          </div>
        </div>
        <ul class="breakdown-list">
          <li><span>Gross Profit</span><span class="num">${formatBDT(bestBank.gross)}</span></li>
          <li class="deduction"><span>AIT (${lsHasTin ? "10%" : "15%"})</span><span class="num">- ${formatBDT(bestBank.ait)}</span></li>
          <li class="deduction"><span>Excise Duty</span><span class="num">- ${formatBDT(bestBank.excise)}</span></li>
          <li><strong>Net Maturity</strong><strong class="num">${formatBDT(bestBank.netMaturity)}</strong></li>
        </ul>
      </article>
    `;

    const tbillCardHTML = tbillResult
      ? `
        <article class="compare-card ${winnerKey === "tbill" ? "is-winner" : ""}">
          <div>
            <div class="compare-top">
              <div>
                <div class="instrument-label">BB Treasury Bill</div>
                <div class="instrument-sub">${escapeHTML(matchingTBill.label)} @ ${matchingTBill.annualYield.toFixed(2)}%</div>
              </div>
              ${
                winnerKey === "tbill"
                  ? `<span class="badge badge-winner">Highest Net</span>`
                  : `<span class="badge badge-gold">0 Excise Duty</span>`
              }
            </div>
            <div class="net-figure-block">
              <div class="net-figure-caption">Net Take-Home Profit</div>
              <div class="net-figure-value">${formatBDT(tbillResult.netProfit)}</div>
            </div>
          </div>
          <ul class="breakdown-list">
            <li><span>Gross Yield (${matchingTBill.days}d)</span><span class="num">${formatBDT(tbillResult.gross)}</span></li>
            <li class="deduction"><span>AIT (${lsHasTin ? "10%" : "15%"})</span><span class="num">- ${formatBDT(tbillResult.ait)}</span></li>
            <li><span>Excise Duty</span><span class="num">৳ 0</span></li>
            <li><strong>Net Maturity</strong><strong class="num">${formatBDT(tbillResult.netMaturity)}</strong></li>
          </ul>
        </article>
      `
      : `
        <article class="compare-card is-disabled">
          <div>
            <div class="compare-top">
              <div>
                <div class="instrument-label">BB Treasury Bill</div>
                <div class="instrument-sub">91d / 182d / 364d Maturities</div>
              </div>
              <span class="badge badge-neutral">Short-Term Only</span>
            </div>
            <div class="net-figure-block">
              <div class="net-figure-caption">Availability</div>
              <div class="net-figure-value" style="font-size: 1.05rem;">Select 3M, 6M, or 1Y</div>
            </div>
          </div>
          <p class="form-helper">
            Treasury Bills mature in 91, 182, or 364 days. Switch tenure to 3M, 6M, or 1Y to compare T-Bill yields.
          </p>
        </article>
      `;

    const spCardHTML = spResult
      ? `
        <article class="compare-card ${winnerKey === "sp" ? "is-winner" : ""}">
          <div>
            <div class="compare-top">
              <div>
                <div class="instrument-label">Shanchaypatra (NSD)</div>
                <div class="instrument-sub">${spResult.tierLabel} @ ${spResult.appliedRate.toFixed(2)}%</div>
              </div>
              ${
                winnerKey === "sp"
                  ? `<span class="badge badge-winner">Highest Net</span>`
                  : `<span class="badge badge-gold">Govt Savings</span>`
              }
            </div>
            <div class="net-figure-block">
              <div class="net-figure-caption">Net Take-Home Profit</div>
              <div class="net-figure-value">${formatBDT(spResult.netProfit)}</div>
            </div>
          </div>
          <ul class="breakdown-list">
            <li><span>Gross Profit</span><span class="num">${formatBDT(spResult.gross)}</span></li>
            <li class="deduction"><span>AIT (${Math.round(spResult.aitRate * 100)}%)</span><span class="num">- ${formatBDT(spResult.ait)}</span></li>
            <li><span>Excise Duty</span><span class="num">৳ 0</span></li>
            <li><strong>Net Maturity</strong><strong class="num">${formatBDT(spResult.netMaturity)}</strong></li>
          </ul>
        </article>
      `
      : `
        <article class="compare-card is-disabled">
          <div>
            <div class="compare-top">
              <div>
                <div class="instrument-label">Shanchaypatra (NSD)</div>
                <div class="instrument-sub">5-Year National Savings</div>
              </div>
              <span class="badge badge-neutral">3Y / 5Y Horizon</span>
            </div>
            <div class="net-figure-block">
              <div class="net-figure-caption">Availability</div>
              <div class="net-figure-value" style="font-size: 1.05rem;">Select 3Y or 5Y</div>
            </div>
          </div>
          <p class="form-helper">
            Shanchaypatra is designed for 3-year to 5-year horizons. Select 3Y or 5Y tenure to compare tiered NSD returns.
          </p>
        </article>
      `;

    cardsContainer.innerHTML = fdrCardHTML + tbillCardHTML + spCardHTML;

    // Update Excise Duty Badge
    document.getElementById("ls-excise-badge").textContent = `Excise Slab: ${formatBDT(bestBank.annualExcise)}/yr`;

    // Sort Bank FDR Rows
    const sortedRows = [...bankRows].sort((a, b) => {
      let comparison = 0;
      if (lsSortKey === "name") {
        comparison = a.name.localeCompare(b.name);
      } else {
        comparison = (a[lsSortKey] || 0) - (b[lsSortKey] || 0);
      }
      return lsSortDir === "asc" ? comparison : -comparison;
    });

    const tbody = document.getElementById("ls-fdr-tbody");
    tbody.innerHTML = sortedRows
      .map((row) => {
        const isTop = row.id === bestBank.id;
        return `
          <tr class="${isTop ? "top-row" : ""}">
            <td>
              <div class="bank-cell">
                <span class="bank-name">${escapeHTML(row.name)}</span>
                <span class="bank-meta">${escapeHTML(row.category)}${row.isIslamic ? " · Provisional" : ""}</span>
              </div>
            </td>
            <td class="num">${row.rate.toFixed(2)}%</td>
            <td class="num">${formatBDT(row.gross)}</td>
            <td class="num" style="color: var(--color-danger);">- ${formatBDT(row.ait)}</td>
            <td class="num" style="color: var(--color-danger);">- ${formatBDT(row.excise)}</td>
            <td class="num"><strong>${formatBDT(row.netProfit)}</strong></td>
            <td class="num"><strong>${formatBDT(row.netMaturity)}</strong></td>
          </tr>
        `;
      })
      .join("");
  }

  /**
   * Renders Tab 1 Mode B: Monthly DPS Calculator & Bank DPS Comparison Table.
   */
  function renderDPSView() {
    const { dpsMonthly, dpsMonths, dpsRate, dpsHasTin } = state;
    const res = calculateDPS(dpsMonthly, dpsRate, dpsMonths, dpsHasTin);

    document.getElementById("dps-out-deposited").textContent = formatBDT(res.totalDeposited);
    document.getElementById("dps-out-gross").textContent = formatBDT(res.grossProfit);
    document.getElementById("dps-out-deductions").textContent = formatBDT(res.ait + res.excise);
    document.getElementById("dps-out-net").textContent = formatBDT(res.netMaturity);

    document.getElementById("dps-detail-gross-mat").textContent = formatBDT(res.maturityGross);
    document.getElementById("dps-detail-ait-pct").textContent = `${Math.round(res.aitRate * 100)}%`;
    document.getElementById("dps-detail-ait").textContent = `- ${formatBDT(res.ait)}`;
    document.getElementById("dps-detail-excise").textContent = `- ${formatBDT(res.excise)}`;
    document.getElementById("dps-detail-net-profit").textContent = formatBDT(res.netProfit);

    document.getElementById("dps-table-tenure-title").textContent = formatTenureLabel(dpsMonths);

    const tenureKey = String(dpsMonths);
    const bankDpsList = BD_RATES.banks
      .map((bank) => {
        const rate = bank.dps[tenureKey] || 0;
        const calc = calculateDPS(dpsMonthly, rate, dpsMonths, dpsHasTin);
        return {
          id: bank.id,
          name: bank.name,
          isIslamic: bank.isIslamic,
          rate,
          grossProfit: calc.grossProfit,
          totalDeductions: calc.ait + calc.excise,
          netMaturity: calc.netMaturity
        };
      })
      .sort((a, b) => b.netMaturity - a.netMaturity);

    const tbody = document.getElementById("dps-bank-tbody");
    tbody.innerHTML = bankDpsList
      .map((item, idx) => {
        return `
          <tr class="${idx === 0 ? "top-row" : ""}" data-dps-rate="${item.rate}" style="cursor: pointer;" title="Click to apply ${item.rate.toFixed(2)}% rate">
            <td>
              <div class="bank-cell">
                <span class="bank-name">${escapeHTML(item.name)}</span>
                <span class="bank-meta">${item.isIslamic ? "Mudaraba Provisional" : "Fixed Compounded DPS"}</span>
              </div>
            </td>
            <td class="num"><strong>${item.rate.toFixed(2)}%</strong></td>
            <td class="num">${formatBDT(item.grossProfit)}</td>
            <td class="num" style="color: var(--color-danger);">- ${formatBDT(item.totalDeductions)}</td>
            <td class="num"><strong>${formatBDT(item.netMaturity)}</strong></td>
          </tr>
        `;
      })
      .join("");
  }

  /**
   * Renders Tab 2: Loan EMI, True Cost SVG Chart & Amortization Schedule.
   */
  let latestLoanResult = null;

  function renderLoanView() {
    const { loanType, loanBank, loanAmount, loanYears, loanRate, loanFee, amortView, amortCollapsed } = state;
    const calc = calculateLoan(loanAmount, loanRate, loanYears, loanFee);
    latestLoanResult = calc;

    const selectedBankObj = BD_RATES.banks.find((b) => b.id === loanBank);
    document.getElementById("loan-preset-badge").textContent = selectedBankObj
      ? `${selectedBankObj.shortName} (${loanType.toUpperCase()})`
      : `Custom (${loanType.toUpperCase()})`;

    document.getElementById("loan-out-emi").textContent = formatBDT(calc.emi);
    document.getElementById("loan-out-interest").textContent = formatBDT(calc.totalInterest);
    document.getElementById("loan-out-upfront").textContent = formatBDT(calc.totalUpfront);
    document.getElementById("loan-out-disbursed").textContent = formatBDT(calc.netDisbursed);

    // SVG Donut Chart
    document.getElementById("loan-svg-container").innerHTML = renderLoanDonutSVG(
      calc.amount,
      calc.totalInterest,
      calc.totalUpfront
    );

    const totalPI = calc.amount + calc.totalInterest || 1;
    const pPct = Math.round((calc.amount / totalPI) * 100);
    const iPct = 100 - pPct;

    document.getElementById("loan-pct-principal").textContent = `${pPct}%`;
    document.getElementById("loan-pct-interest").textContent = `${iPct}%`;
    document.getElementById("loan-legend-principal").textContent = formatBDT(calc.amount);
    document.getElementById("loan-legend-interest").textContent = formatBDT(calc.totalInterest);
    document.getElementById("loan-fee-detail").textContent = `${formatBDT(calc.fee)} + ${formatBDT(calc.vat)}`;
    document.getElementById("loan-legend-fees").textContent = formatBDT(calc.totalUpfront);
    document.getElementById("loan-legend-total").textContent = formatBDT(calc.totalPayment);

    // Amortization Table
    const wrapper = document.getElementById("amort-table-wrapper");
    wrapper.classList.toggle("hidden", amortCollapsed);

    const visBtn = document.getElementById("toggle-amort-visibility");
    visBtn.setAttribute("aria-expanded", String(!amortCollapsed));
    visBtn.querySelector("span").textContent = amortCollapsed ? "Expand Table" : "Collapse Table";

    const granBtn = document.getElementById("toggle-amort-granularity");
    granBtn.querySelector("span").textContent = amortView === "yearly" ? "Show Monthly" : "Show Yearly";
    document.getElementById("amort-period-header").textContent = amortView === "yearly" ? "Year" : "Month";

    const scheduleRows = amortView === "yearly" ? calc.yearlySchedule : calc.monthlySchedule;
    const tbody = document.getElementById("amort-tbody");
    tbody.innerHTML = scheduleRows
      .map(
        (r) => `
          <tr>
            <td><strong>${escapeHTML(r.label)}</strong></td>
            <td class="num">${formatBDT(r.openingBalance)}</td>
            <td class="num">${formatBDT(r.emi)}</td>
            <td class="num">${formatBDT(r.principalPaid)}</td>
            <td class="num">${formatBDT(r.interestPaid)}</td>
            <td class="num"><strong>${formatBDT(r.closingBalance)}</strong></td>
          </tr>
        `
      )
      .join("");
  }

  /**
   * Renders Tab 3: Live Bank & Government Security Rate Directory.
   */
  function renderDirectoryView() {
    const query = state.dirSearch.trim().toLowerCase();
    const filter = state.dirFilter;

    const rows = [];

    // Government Securities (T-Bills & Shanchaypatra)
    if (filter === "all" || filter === "govt") {
      const tb91 = BD_RATES.treasuryBills.find((t) => t.tenorMonths === 3);
      const tb182 = BD_RATES.treasuryBills.find((t) => t.tenorMonths === 6);
      const tb364 = BD_RATES.treasuryBills.find((t) => t.tenorMonths === 12);

      rows.push({
        name: "Bangladesh Bank Treasury Bills (T-Bills)",
        meta: "Sovereign Discount Security · 0 Excise Duty",
        badge: "Govt Security",
        col3m6m: `${tb91.annualYield.toFixed(2)}% / ${tb182.annualYield.toFixed(2)}%`,
        col1y: `${tb364.annualYield.toFixed(2)}%`,
        col3y: "—",
        col5y: "—",
        details: "Min ৳ 1,00,000 · 10% AIT (e-TIN)"
      });

      BD_RATES.shanchaypatra.schemes.forEach((sp) => {
        rows.push({
          name: sp.name,
          meta: sp.eligibility,
          badge: "Govt Savings",
          col3m6m: "—",
          col1y: "—",
          col3y: `${sp.tiers[0].rate.toFixed(2)}% (Tier 1)`,
          col5y: `${sp.tiers[0].rate.toFixed(2)}% – ${sp.tiers[2].rate.toFixed(2)}%`,
          details: `${sp.payoutFrequency} · 5% AIT <= 5L`
        });
      });
    }

    // Bank Rows
    BD_RATES.banks.forEach((bank) => {
      if (filter === "govt") return;

      if (filter === "all" || filter === "fdr") {
        rows.push({
          name: `${bank.name} — FDR`,
          meta: `${bank.category}${bank.isIslamic ? " · Mudaraba Provisional" : ""}`,
          badge: "Bank FDR",
          col3m6m: `${bank.fdr["3"].toFixed(2)}% / ${bank.fdr["6"].toFixed(2)}%`,
          col1y: `${bank.fdr["12"].toFixed(2)}%`,
          col3y: `${bank.fdr["36"].toFixed(2)}%`,
          col5y: `${bank.fdr["60"].toFixed(2)}%`,
          details: `Home Loan: ${bank.loans.home.rate.toFixed(2)}% · Personal: ${bank.loans.personal.rate.toFixed(2)}%`
        });
      }

      if (filter === "dps") {
        rows.push({
          name: `${bank.name} — Monthly DPS`,
          meta: `${bank.category} · Monthly Compounded`,
          badge: "Bank DPS",
          col3m6m: "—",
          col1y: `${bank.dps["12"].toFixed(2)}%`,
          col3y: `${bank.dps["36"].toFixed(2)}%`,
          col5y: `${bank.dps["60"].toFixed(2)}%`,
          details: `10-Year DPS: ${bank.dps["120"].toFixed(2)}%`
        });
      }

      if (filter === "loans") {
        rows.push({
          name: `${bank.name} — Retail Loans`,
          meta: `${bank.category} · Reducing Balance`,
          badge: "Retail Loans",
          col3m6m: `Fee: ${bank.loans.personal.feePercent.toFixed(2)}%`,
          col1y: `Home: ${bank.loans.home.rate.toFixed(2)}%`,
          col3y: `Car: ${bank.loans.car.rate.toFixed(2)}%`,
          col5y: `Personal: ${bank.loans.personal.rate.toFixed(2)}%`,
          details: `+15% Govt VAT on Processing Fee`
        });
      }
    });

    const filtered = query
      ? rows.filter(
          (r) =>
            r.name.toLowerCase().includes(query) ||
            r.meta.toLowerCase().includes(query) ||
            r.badge.toLowerCase().includes(query) ||
            r.details.toLowerCase().includes(query)
        )
      : rows;

    document.getElementById("directory-count-badge").textContent = `${filtered.length} Schedules`;

    const tbody = document.getElementById("directory-tbody");
    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 2rem; color: var(--color-text-muted);">
            No matching bank or financial instrument found for "${escapeHTML(state.dirSearch)}".
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered
      .map(
        (r) => `
          <tr>
            <td>
              <div class="bank-cell">
                <span class="bank-name">${escapeHTML(r.name)}</span>
                <span class="bank-meta">${escapeHTML(r.meta)}</span>
              </div>
            </td>
            <td><span class="badge badge-neutral">${escapeHTML(r.badge)}</span></td>
            <td class="num">${escapeHTML(r.col3m6m)}</td>
            <td class="num"><strong>${escapeHTML(r.col1y)}</strong></td>
            <td class="num">${escapeHTML(r.col3y)}</td>
            <td class="num">${escapeHTML(r.col5y)}</td>
            <td class="num" style="font-size: 0.8125rem; color: var(--color-text-muted);">${escapeHTML(r.details)}</td>
          </tr>
        `
      )
      .join("");
  }

  /**
   * Master UI Update Pipeline (<16ms synchronous render + URL state sync).
   */
  function updateApp(skipUrlSync = false) {
    syncControlValuesFromState();

    if (state.tab === "invest") {
      if (state.mode === "lumpsum") {
        renderLumpSumView();
      } else {
        renderDPSView();
      }
    } else if (state.tab === "loan") {
      renderLoanView();
    } else if (state.tab === "rates") {
      renderDirectoryView();
    }

    if (!skipUrlSync) {
      syncURLWithState();
    }
  }

  // ==========================================================================
  // 5. EVENT BINDING & INITIALIZATION
  // ==========================================================================

  function populateStaticOptions() {
    // Last Updated Badge
    const updatedEl = document.getElementById("last-updated-text");
    if (updatedEl && window.BD_RATES && BD_RATES.meta) {
      updatedEl.textContent = BD_RATES.meta.lastUpdated;
    }

    // Loan Bank Presets Dropdown
    const bankSelect = document.getElementById("loan-bank-preset");
    if (bankSelect && window.BD_RATES) {
      BD_RATES.banks.forEach((bank) => {
        const opt = document.createElement("option");
        opt.value = bank.id;
        opt.textContent = bank.name;
        bankSelect.appendChild(opt);
      });
    }
  }

  function applyLoanBankPreset() {
    if (state.loanBank === "custom") return;
    const bank = BD_RATES.banks.find((b) => b.id === state.loanBank);
    if (!bank || !bank.loans[state.loanType]) return;

    state.loanRate = bank.loans[state.loanType].rate;
    state.loanFee = bank.loans[state.loanType].feePercent;
  }

  function bindEvents() {
    // 3-Tab Navigation + Keyboard Left/Right Arrow Support
    const tabButtons = Array.from(document.querySelectorAll(".tab-btn"));
    tabButtons.forEach((btn, index) => {
      btn.addEventListener("click", () => {
        state.tab = btn.dataset.tab;
        updateApp();
      });

      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const nextIdx = (index + dir + tabButtons.length) % tabButtons.length;
          tabButtons[nextIdx].focus();
          state.tab = tabButtons[nextIdx].dataset.tab;
          updateApp();
        }
      });
    });

    // Viral Share: Copy Scenario Link with Contextual Summary Toast
    document.getElementById("copy-link-btn").addEventListener("click", async () => {
      syncURLWithState();
      const shareUrl = window.location.href;

      let summary = "Hisab Kitab Scenario";
      if (state.tab === "invest") {
        if (state.mode === "lumpsum") {
          const tenorMap = { 3: "3M", 6: "6M", 12: "1Y", 36: "3Y", 60: "5Y" };
          summary = `${formatBDT(state.lsPrincipal)} ${tenorMap[state.lsMonths] || state.lsMonths + "M"} Comparison`;
        } else {
          summary = `${formatBDT(state.dpsMonthly)}/mo ${state.dpsMonths / 12}Y DPS`;
        }
      } else if (state.tab === "loan") {
        summary = `${formatBDT(state.loanAmount)} ${state.loanYears}Y Loan EMI`;
      } else {
        summary = "Bangladesh Bank Rate Directory";
      }

      const toastMsg = `Copied link for ${summary}`;
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast(toastMsg);
      } catch (_err) {
        const temp = document.createElement("input");
        temp.value = shareUrl;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
        showToast(toastMsg);
      }
    });

    // Blur Sanitization for Cleared / Zeroed Numeric Inputs
    const blurGuards = [
      { id: "ls-principal", key: "lsPrincipal", min: 10000, max: 50000000, fallback: 500000 },
      { id: "dps-monthly", key: "dpsMonthly", min: 500, max: 500000, fallback: 5000 },
      { id: "dps-rate", key: "dpsRate", min: 1, max: 25, fallback: 9.5 },
      { id: "loan-amount", key: "loanAmount", min: 50000, max: 50000000, fallback: 500000 },
      { id: "loan-years", key: "loanYears", min: 1, max: 25, fallback: 5, round: true },
      { id: "loan-rate", key: "loanRate", min: 1, max: 30, fallback: 13.5 },
      { id: "loan-fee", key: "loanFee", min: 0, max: 10, fallback: 0.5 }
    ];

    blurGuards.forEach(({ id, key, min, max, fallback, round }) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("blur", () => {
        const raw = el.value.trim();
        let clean = raw === "" ? fallback : clampNumber(raw, min, max, fallback);
        if (round) clean = Math.round(clean);
        state[key] = clean;
        el.value = clean;
        updateApp();
      });
    });

    // Tab 1 Mode Switcher
    document.getElementById("mode-btn-lumpsum").addEventListener("click", () => {
      state.mode = "lumpsum";
      updateApp();
    });
    document.getElementById("mode-btn-dps").addEventListener("click", () => {
      state.mode = "dps";
      updateApp();
    });

    // Tab 1A: Lump-Sum Inputs
    document.getElementById("ls-principal").addEventListener("input", (e) => {
      state.lsPrincipal = clampNumber(e.target.value, 0, 50000000, 0);
      updateApp();
    });
    document.getElementById("ls-principal-slider").addEventListener("input", (e) => {
      state.lsPrincipal = Number(e.target.value);
      updateApp();
    });
    document.querySelectorAll("#ls-principal-pills .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lsPrincipal = Number(btn.dataset.val);
        updateApp();
      });
    });
    document.querySelectorAll("#ls-tenure-pills .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lsMonths = Number(btn.dataset.months);
        updateApp();
      });
    });
    document.getElementById("ls-has-tin").addEventListener("change", (e) => {
      state.lsHasTin = e.target.checked;
      updateApp();
    });

    // Tab 1A: FDR Table Column Sorting
    document.querySelectorAll("#ls-fdr-table th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const key = th.dataset.sort;
        if (state.lsSortKey === key) {
          state.lsSortDir = state.lsSortDir === "asc" ? "desc" : "asc";
        } else {
          state.lsSortKey = key;
          state.lsSortDir = key === "name" ? "asc" : "desc";
        }
        updateApp();
      });
    });

    // Tab 1B: Monthly DPS Inputs
    document.getElementById("dps-monthly").addEventListener("input", (e) => {
      state.dpsMonthly = clampNumber(e.target.value, 0, 500000, 0);
      updateApp();
    });
    document.getElementById("dps-monthly-slider").addEventListener("input", (e) => {
      state.dpsMonthly = Number(e.target.value);
      updateApp();
    });
    document.querySelectorAll("#dps-monthly-pills .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dpsMonthly = Number(btn.dataset.val);
        updateApp();
      });
    });
    document.querySelectorAll("#dps-tenure-pills .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dpsMonths = Number(btn.dataset.months);
        updateApp();
      });
    });
    document.getElementById("dps-rate").addEventListener("input", (e) => {
      state.dpsRate = clampNumber(e.target.value, 0, 25, 0);
      updateApp();
    });
    document.getElementById("dps-has-tin").addEventListener("change", (e) => {
      state.dpsHasTin = e.target.checked;
      updateApp();
    });

    // Click Bank DPS Row to Load Rate Preset
    document.getElementById("dps-bank-tbody").addEventListener("click", (e) => {
      const tr = e.target.closest("tr[data-dps-rate]");
      if (!tr) return;
      state.dpsRate = Number(tr.dataset.dpsRate);
      updateApp();
      showToast(`Applied ${state.dpsRate.toFixed(2)}% DPS rate`);
    });

    // Tab 2: Loan EMI Inputs
    document.getElementById("loan-type").addEventListener("change", (e) => {
      state.loanType = e.target.value;
      applyLoanBankPreset();
      updateApp();
    });
    document.getElementById("loan-bank-preset").addEventListener("change", (e) => {
      state.loanBank = e.target.value;
      applyLoanBankPreset();
      updateApp();
    });
    document.getElementById("loan-amount").addEventListener("input", (e) => {
      state.loanAmount = clampNumber(e.target.value, 0, 50000000, 0);
      updateApp();
    });
    document.getElementById("loan-amount-slider").addEventListener("input", (e) => {
      state.loanAmount = Number(e.target.value);
      updateApp();
    });
    document.querySelectorAll("#loan-amount-pills .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.loanAmount = Number(btn.dataset.val);
        updateApp();
      });
    });
    document.getElementById("loan-years").addEventListener("input", (e) => {
      state.loanYears = Math.round(clampNumber(e.target.value, 1, 25, 1));
      updateApp();
    });
    document.getElementById("loan-years-slider").addEventListener("input", (e) => {
      state.loanYears = Number(e.target.value);
      updateApp();
    });
    document.getElementById("loan-rate").addEventListener("input", (e) => {
      state.loanBank = "custom";
      state.loanRate = clampNumber(e.target.value, 0, 30, 0);
      updateApp();
    });
    document.getElementById("loan-fee").addEventListener("input", (e) => {
      state.loanBank = "custom";
      state.loanFee = clampNumber(e.target.value, 0, 10, 0);
      updateApp();
    });

    // Amortization Controls & CSV Export
    document.getElementById("toggle-amort-granularity").addEventListener("click", () => {
      state.amortView = state.amortView === "yearly" ? "monthly" : "yearly";
      updateApp(true);
    });
    document.getElementById("toggle-amort-visibility").addEventListener("click", () => {
      state.amortCollapsed = !state.amortCollapsed;
      updateApp(true);
    });
    document.getElementById("download-csv-btn").addEventListener("click", () => {
      if (!latestLoanResult) return;
      const schedule =
        state.amortView === "yearly"
          ? latestLoanResult.yearlySchedule
          : latestLoanResult.monthlySchedule;
      exportAmortizationCSV(schedule, {
        type: state.loanType,
        amount: latestLoanResult.amount,
        rate: latestLoanResult.annualRate,
        years: latestLoanResult.years,
        emi: latestLoanResult.emi
      });
      showToast("Amortization CSV downloaded");
    });

    // Tab 3: Directory Search & Filters
    document.getElementById("directory-search").addEventListener("input", (e) => {
      state.dirSearch = e.target.value;
      updateApp(true);
    });
    document.querySelectorAll("#directory-filter-pills .pill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dirFilter = btn.dataset.filter;
        updateApp();
      });
    });
  }

  // Bootstrap Application
  document.addEventListener("DOMContentLoaded", () => {
    populateStaticOptions();
    hydrateStateFromURL();
    bindEvents();
    updateApp(true);
    refreshIcons();
  });
})();