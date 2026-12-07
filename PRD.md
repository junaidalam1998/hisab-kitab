\# Product Requirements Document (PRD): BD FinCalc & Rate Hub (MVP) Name of the web app: **Hisab Kitab**

\#\# 1\. Objective  
Launch a fast, zero-login web application for Bangladeshi retail savers and borrowers to instantly calculate \*\*net take-home returns\*\* (after Bangladesh tax & excise duty) across \*\*Bank FDR, DPS, Shanchaypatra, and Treasury Bills\*\*, plus \*\*true borrowing costs\*\* (EMI \+ processing fees/VAT) on bank loans, alongside a verified rate comparison table.

\#\# 2\. Target Audience & Core Value  
\- \*\*Primary Users:\*\* Salaried professionals, middle-class savers, and retail loan seekers in Bangladesh.  
\- \*\*Core Differentiator:\*\* Automatically accounts for Bangladeshi tax rules (10% vs. 15% AIT based on e-TIN status, tiered Shanchaypatra yields, T-Bill discount yields, and Bangladesh Bank Excise Duty tiers) and upfront loan fees.

\#\# 3\. MVP Scope (Strictly In-Scope for Today's Launch)  
1\. \*\*Single-Page 3-Tab Interface:\*\*  
   \- \*\*Tab 1: Invest & Compare (Lump-Sum & Monthly DPS):\*\*  
     \- \*\*Mode A — Lump-Sum Comparator (FDR vs. Shanchaypatra vs. T-Bills):\*\*  
       \- Inputs: Principal Amount (BDT, default \`500000\`), Tenure (\`3M\`, \`6M\`, \`1Y\`, \`3Y\`, \`5Y\`), and \`Has e-TIN\` toggle (default \`true\`).  
       \- Outputs: Side-by-side winner cards comparing \*\*Best Bank FDR\*\*, \*\*Bangladesh Bank T-Bill\*\* (for 3M/6M/1Y), and \*\*Shanchaypatra\*\* (for 3Y/5Y) after AIT & Excise Duty, plus a sortable bank FDR table.  
     \- \*\*Mode B — Monthly DPS Calculator:\*\*  
       \- Inputs: Monthly Deposit (BDT, default \`5000\`), Tenure (\`1Y\`, \`3Y\`, \`5Y\`, \`10Y\`), Interest Rate (\`%\`, default \`9.5%\` or selectable from bank DPS presets), and \`Has e-TIN\` toggle.  
       \- Outputs: Total Deposited, Gross Profit, AIT Deducted, Excise Duty Deducted (based on maturity balance), and Net Maturity Payout \+ Bank DPS Rate Comparison.  
   \- \*\*Tab 2: Loan EMI & True Cost Calculator:\*\*  
     \- Inputs: Loan Type (\`Personal\`, \`Home\`, \`Car\`), Loan Amount (BDT, default \`500000\`), Tenure in Years (\`1\` to \`25\`), Bank Preset Dropdown (auto-fills rate & processing fee) OR Custom Rate/Fee inputs.  
     \- Outputs: Monthly EMI, Total Interest, Upfront Fee \+ 15% VAT, Visual Principal vs. Interest chart, and an expandable Amortization Table with CSV download.  
   \- \*\*Tab 3: Live Bank Rate Table:\*\*  
     \- Filterable/searchable directory of top Bangladeshi banks' FDR, DPS, T-Bill, and Loan rates with a "Last Updated" badge.  
2\. \*\*Shareable URL State:\*\* Sync active tab and inputs with URL query parameters so users can share scenarios on Facebook/WhatsApp.  
3\. \*\*Currency Formatting:\*\* Standard South Asian/BDT comma notation (e.g., \`৳ 5,00,000\` via \`en-IN\` locale).

\#\# 4\. Out of Scope (Do Not Build Today)  
\- User login, authentication, or backend databases (use static \`src/data/rates.json\`).  
\- Live scraping or payment gateways.

\#\# 5\. Technical Constraints  
\- \*\*Framework:\*\* Next.js 14+ (App Router), TypeScript, Tailwind CSS, \`lucide-react\`.  
\- \*\*Deployment:\*\* Static/SSR-ready for Vercel.

