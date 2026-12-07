/**
 * Hisab Kitab — Bangladesh Retail Banking & Treasury Rate Dataset
 * Vanilla JS Static Data Module (Zero Dependencies)
 * Currency: BDT (৳)
 */

const BD_RATES = {
  meta: {
    lastUpdated: "December 2026",
    sourceNote: "Indicative retail schedules based on published bank rate sheets & Bangladesh Bank auction cut-offs.",
    currency: "BDT",
    locale: "en-IN",
    vatRateOnLoanFee: 0.15,
    aitRates: {
      withTin: 0.10,
      withoutTin: 0.15,
      shanchaypatraLowSlabLimit: 500000, // <= 5 Lakh BDT cumulative gets 5% AIT
      shanchaypatraLowSlabRate: 0.05,
      shanchaypatraStandardRate: 0.10
    }
  },

  // Bangladesh Bank Treasury Bills (Government Securities — 0 Excise Duty)
  treasuryBills: [
    {
      id: "tbill-91",
      tenorMonths: 3,
      days: 91,
      label: "91-Day T-Bill (3M)",
      annualYield: 11.45,
      minInvestment: 100000,
      issuer: "Bangladesh Bank"
    },
    {
      id: "tbill-182",
      tenorMonths: 6,
      days: 182,
      label: "182-Day T-Bill (6M)",
      annualYield: 11.75,
      minInvestment: 100000,
      issuer: "Bangladesh Bank"
    },
    {
      id: "tbill-364",
      tenorMonths: 12,
      days: 364,
      label: "364-Day T-Bill (1Y)",
      annualYield: 11.95,
      minInvestment: 100000,
      issuer: "Bangladesh Bank"
    }
  ],

  // National Savings Directorate (NSD) Shanchaypatra Schemes (5-Year Maturity, 0 Excise Duty)
  shanchaypatra: {
    schemes: [
      {
        id: "paribar",
        name: "Paribar Shanchaypatra (5Y)",
        eligibility: "Women (18+), Senior Citizens (65+), Physically Challenged",
        payoutFrequency: "Monthly",
        tenureMonths: 60,
        minTenureAllowedMonths: 36, // Competitive comparison window: 3Y & 5Y
        tiers: [
          { maxPrincipal: 1500000, rate: 11.52 },
          { maxPrincipal: 3000000, rate: 10.50 },
          { maxPrincipal: Infinity, rate: 9.50 }
        ]
      },
      {
        id: "5yr-bd",
        name: "5-Year Bangladesh Shanchaypatra",
        eligibility: "All Bangladeshi Citizens (18+)",
        payoutFrequency: "At Maturity",
        tenureMonths: 60,
        minTenureAllowedMonths: 36,
        tiers: [
          { maxPrincipal: 1500000, rate: 11.28 },
          { maxPrincipal: 3000000, rate: 10.30 },
          { maxPrincipal: Infinity, rate: 9.30 }
        ]
      }
    ]
  },

  // Bangladesh Bank Excise Duty Slabs (Annual Charge Based on Peak Account Balance)
  exciseDutySlabs: [
    { min: 0, max: 100000, annualDuty: 0 },
    { min: 100001, max: 500000, annualDuty: 150 },
    { min: 500001, max: 1000000, annualDuty: 500 },
    { min: 1000001, max: 5000000, annualDuty: 3000 },
    { min: 5000001, max: 10000000, annualDuty: 5000 },
    { min: 10000001, max: Infinity, annualDuty: 15000 }
  ],

  // 10 Major Retail Banks in Bangladesh
  banks: [
    {
      id: "brac",
      name: "BRAC Bank PLC",
      shortName: "BRAC Bank",
      category: "Private Commercial",
      isIslamic: false,
      fdr: {
        "3": 9.25,
        "6": 9.75,
        "12": 10.25,
        "36": 10.00,
        "60": 9.75
      },
      dps: {
        "12": 8.75,
        "36": 9.50,
        "60": 9.75,
        "120": 9.50
      },
      loans: {
        personal: { rate: 13.75, feePercent: 0.50 },
        home: { rate: 12.25, feePercent: 0.50 },
        car: { rate: 13.00, feePercent: 0.50 }
      }
    },
    {
      id: "city",
      name: "The City Bank PLC",
      shortName: "City Bank",
      category: "Private Commercial",
      isIslamic: false,
      fdr: {
        "3": 9.50,
        "6": 10.00,
        "12": 10.50,
        "36": 10.25,
        "60": 10.00
      },
      dps: {
        "12": 9.00,
        "36": 9.75,
        "60": 10.00,
        "120": 9.75
      },
      loans: {
        personal: { rate: 13.50, feePercent: 0.50 },
        home: { rate: 12.00, feePercent: 0.50 },
        car: { rate: 12.75, feePercent: 0.50 }
      }
    },
    {
      id: "ebl",
      name: "Eastern Bank PLC",
      shortName: "EBL",
      category: "Private Commercial",
      isIslamic: false,
      fdr: {
        "3": 9.00,
        "6": 9.50,
        "12": 10.10,
        "36": 9.85,
        "60": 9.60
      },
      dps: {
        "12": 8.50,
        "36": 9.25,
        "60": 9.50,
        "120": 9.25
      },
      loans: {
        personal: { rate: 13.25, feePercent: 0.50 },
        home: { rate: 11.90, feePercent: 0.50 },
        car: { rate: 12.50, feePercent: 0.50 }
      }
    },
    {
      id: "dbbl",
      name: "Dutch-Bangla Bank PLC",
      shortName: "DBBL",
      category: "Private Commercial",
      isIslamic: false,
      fdr: {
        "3": 8.50,
        "6": 9.00,
        "12": 9.50,
        "36": 9.25,
        "60": 9.00
      },
      dps: {
        "12": 8.25,
        "36": 8.75,
        "60": 9.00,
        "120": 9.00
      },
      loans: {
        personal: { rate: 13.00, feePercent: 0.50 },
        home: { rate: 11.75, feePercent: 0.50 },
        car: { rate: 12.25, feePercent: 0.50 }
      }
    },
    {
      id: "prime",
      name: "Prime Bank PLC",
      shortName: "Prime Bank",
      category: "Private Commercial",
      isIslamic: false,
      fdr: {
        "3": 9.60,
        "6": 10.15,
        "12": 10.65,
        "36": 10.30,
        "60": 10.00
      },
      dps: {
        "12": 9.00,
        "36": 9.65,
        "60": 10.10,
        "120": 9.85
      },
      loans: {
        personal: { rate: 13.90, feePercent: 0.50 },
        home: { rate: 12.40, feePercent: 0.50 },
        car: { rate: 13.10, feePercent: 0.50 }
      }
    },
    {
      id: "scb",
      name: "Standard Chartered Bangladesh",
      shortName: "Standard Chartered",
      category: "Foreign Commercial",
      isIslamic: false,
      fdr: {
        "3": 7.75,
        "6": 8.25,
        "12": 8.75,
        "36": 8.50,
        "60": 8.25
      },
      dps: {
        "12": 7.50,
        "36": 8.00,
        "60": 8.25,
        "120": 8.00
      },
      loans: {
        personal: { rate: 13.50, feePercent: 0.50 },
        home: { rate: 11.50, feePercent: 0.50 },
        car: { rate: 12.25, feePercent: 0.50 }
      }
    },
    {
      id: "pubali",
      name: "Pubali Bank PLC",
      shortName: "Pubali Bank",
      category: "Private Commercial",
      isIslamic: false,
      fdr: {
        "3": 9.25,
        "6": 9.75,
        "12": 10.25,
        "36": 10.00,
        "60": 9.75
      },
      dps: {
        "12": 8.75,
        "36": 9.40,
        "60": 9.75,
        "120": 9.50
      },
      loans: {
        personal: { rate: 13.50, feePercent: 0.50 },
        home: { rate: 12.00, feePercent: 0.50 },
        car: { rate: 12.75, feePercent: 0.50 }
      }
    },
    {
      id: "mtb",
      name: "Mutual Trust Bank PLC",
      shortName: "MTB",
      category: "Private Commercial",
      isIslamic: false,
      fdr: {
        "3": 9.50,
        "6": 10.00,
        "12": 10.50,
        "36": 10.15,
        "60": 9.90
      },
      dps: {
        "12": 8.90,
        "36": 9.60,
        "60": 9.90,
        "120": 9.65
      },
      loans: {
        personal: { rate: 13.85, feePercent: 0.50 },
        home: { rate: 12.35, feePercent: 0.50 },
        car: { rate: 13.00, feePercent: 0.50 }
      }
    },
    {
      id: "ibbl",
      name: "Islami Bank Bangladesh PLC",
      shortName: "Islami Bank",
      category: "Islamic Shariah",
      isIslamic: true,
      fdr: {
        "3": 9.10,
        "6": 9.55,
        "12": 10.00,
        "36": 9.75,
        "60": 9.50
      },
      dps: {
        "12": 8.60,
        "36": 9.25,
        "60": 9.60,
        "120": 9.40
      },
      loans: {
        personal: { rate: 13.50, feePercent: 0.50 },
        home: { rate: 12.10, feePercent: 0.50 },
        car: { rate: 12.80, feePercent: 0.50 }
      }
    },
    {
      id: "bankasia",
      name: "Bank Asia PLC",
      shortName: "Bank Asia",
      category: "Private Commercial",
      isIslamic: false,
      fdr: {
        "3": 9.40,
        "6": 9.90,
        "12": 10.40,
        "36": 10.10,
        "60": 9.85
      },
      dps: {
        "12": 8.85,
        "36": 9.50,
        "60": 9.85,
        "120": 9.60
      },
      loans: {
        personal: { rate: 13.80, feePercent: 0.50 },
        home: { rate: 12.25, feePercent: 0.50 },
        car: { rate: 12.90, feePercent: 0.50 }
      }
    }
  ]
};