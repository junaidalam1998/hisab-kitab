\# Engineering & Architecture Context

\#\# Tech Stack Rules  
\- Next.js (App Router) with TypeScript (\`strict: true\`).  
\- Tailwind CSS for styling (mobile-first, clean fintech aesthetic: slate/emerald/white palette).  
\- No external state libraries (use React \`useState\`, \`useMemo\`, and Next.js \`useSearchParams\`).  
\- All rate data lives in \`src/data/rates.json\`.

\#\# Strict Folder Structure  
\- \`src/data/rates.json\` \-\> Static bank FDR, DPS, T-Bill, Shanchaypatra, and Loan rate dataset.  
\- \`src/types/finance.ts\` \-\> TypeScript interfaces for rates and calculation outputs.  
\- \`src/lib/calculators.ts\` \-\> Pure, deterministic math functions for FDR, DPS, T-Bill, Shanchaypatra, Excise Duty, and Loan Amortization.  
\- \`src/lib/formatters.ts\` \-\> BDT currency formatter (\`en-IN\` locale) and CSV export helper.  
\- \`src/components/InvestTab.tsx\` \-\> Tab 1 UI (Lump-Sum FDR/T-Bill/Shanchaypatra \+ Monthly DPS toggle).  
\- \`src/components/LoanTab.tsx\` \-\> Tab 2 UI (EMI, Fee/VAT breakdown, Amortization table).  
\- \`src/components/RatesTableTab.tsx\` \-\> Tab 3 UI (Searchable/filterable bank rate table).  
\- \`src/app/page.tsx\` \-\> Main shell, header, tab navigation, disclaimer footer.

\#\# Bangladesh Financial Math Specifications (Must Implement Exactly)  
1\. \*\*Excise Duty Helper (\`calculateExciseDuty(peakBalance, months)\`):\*\*  
   \- Annual tier based on peak balance:  
     \- \`\<= 100,000\` BDT: \`0\`  
     \- \`100,001 \- 500,000\` BDT: \`150\` BDT/yr  
     \- \`500,001 \- 1,000,000\` BDT: \`500\` BDT/yr  
     \- \`1,000,001 \- 5,000,000\` BDT: \`3,000\` BDT/yr  
     \- \`5,000,001 \- 10,000,000\` BDT: \`5,000\` BDT/yr  
     \- \`\> 10,000,000\` BDT: \`15,000\` BDT/yr  
   \- Multiply annual duty by \`Math.max(1, Math.ceil(months / 12))\`.  
2\. \*\*FDR Math:\*\*  
   \- \`grossInterest \= principal \* (annualRate / 100\) \* (months / 12)\`  
   \- \`aitRate \= hasTin ? 0.10 : 0.15\`  
   \- \`aitAmount \= grossInterest \* aitRate\`  
   \- \`exciseDuty \= calculateExciseDuty(principal \+ grossInterest, months)\`  
   \- \`netProfit \= grossInterest \- aitAmount \- exciseDuty\`  
3\. \*\*Monthly DPS Math (Monthly Compounding):\*\*  
   \- \`totalDeposited \= monthlyDeposit \* months\`  
   \- \`r \= (annualRate / 100\) / 12\`  
   \- \`maturityGross \= monthlyDeposit \* (((Math.pow(1 \+ r, months) \- 1\) / r) \* (1 \+ r))\`  
   \- \`grossProfit \= maturityGross \- totalDeposited\`  
   \- \`aitAmount \= grossProfit \* (hasTin ? 0.10 : 0.15)\`  
   \- \`exciseDuty \= calculateExciseDuty(maturityGross, months)\`  
   \- \`netMaturity \= maturityGross \- aitAmount \- exciseDuty\`  
4\. \*\*Treasury Bill (T-Bill) Math (91d \= 3M, 182d \= 6M, 364d \= 12M):\*\*  
   \- \`grossProfit \= principal \* (annualYield / 100\) \* (days / 365)\`  
   \- \`aitAmount \= grossProfit \* (hasTin ? 0.10 : 0.15)\`  
   \- \`exciseDuty \= 0\` (Government securities do not incur bank account excise duty).  
   \- \`netProfit \= grossProfit \- aitAmount\`  
5\. \*\*Shanchaypatra Math (5-Year Schemes):\*\*  
   \- Tiered rate based on principal: \`\<= 1,500,000\` (Tier 1), \`1,500,001 \- 3,000,000\` (Tier 2), \`\> 3,000,000\` (Tier 3).  
   \- \`aitRate \= 0.10\` (flat 10%), \`exciseDuty \= 0\`.  
6\. \*\*Loan Amortization Math:\*\*  
   \- Standard reducing-balance monthly EMI formula.  
   \- \`processingFee \= loanAmount \* (processingFeePercent / 100)\`  
   \- \`vatOnFee \= processingFee \* 0.15\`  
   \- \`netDisbursedCash \= loanAmount \- processingFee \- vatOnFee\`

