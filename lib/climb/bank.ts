// ============================================================================
// DAILY CLIMB QUESTION BANK
// ============================================================================
// How to edit (no coding needed):
// - Each question has answers grouped by DEPTH, from the obvious one
//   (mailroom) to the deep cut only a strong candidate knows (corner).
// - One answer per string. Put other ways of saying it after a "|".
//   The first name is what players see. Example:
//     "Stock-based compensation | SBC | stock comp"
// - Typos, plurals, capitals and "&" vs "and" are handled automatically.
// - Answers not on the list get graded by AI, which can award up to VP.
//   Only answers on this list can earn Corner Office.
// - Every question needs a unique id. Don't change an id after launch.
// ============================================================================

export type Depth = "mailroom" | "intern" | "analyst" | "vp" | "corner";

export type ClimbPrompt = {
  id: string;
  category: "Accounting" | "Valuation" | "M&A" | "LBO" | "Capital Markets" | "Recruiting";
  prompt: string;
  answers: Record<Depth, string[]>;
};

export const CLIMB_PROMPTS: ClimbPrompt[] = [
  {
    id: "noncash-addbacks",
    category: "Accounting",
    prompt: "Name a non-cash expense you add back in cash flow from operations",
    answers: {
      mailroom: ["Depreciation | D&A | depreciation and amortization", "Amortization"],
      intern: ["Stock-based compensation | SBC | stock comp | share-based compensation"],
      analyst: [
        "Deferred taxes | deferred tax expense | deferred income taxes",
        "Impairment | goodwill impairment | asset impairment | write-down",
        "Inventory write-down | inventory impairment",
      ],
      vp: [
        "Amortization of debt issuance costs | amortization of deferred financing fees | deferred financing fees",
        "Loss on sale of assets | loss on sale of PP&E | loss on disposal",
        "Unrealized losses | unrealized loss on investments",
      ],
      corner: [
        "PIK interest | paid-in-kind interest | payment in kind interest",
        "Amortization of debt discount | OID amortization | original issue discount amortization",
        "Equity method losses | losses from equity method investments",
      ],
    },
  },
  {
    id: "current-assets",
    category: "Accounting",
    prompt: "Name a current asset on the balance sheet",
    answers: {
      mailroom: ["Cash | cash and cash equivalents", "Accounts receivable | AR | receivables", "Inventory"],
      intern: ["Prepaid expenses | prepaids", "Short-term investments | marketable securities"],
      analyst: ["Other current assets", "Notes receivable"],
      vp: ["Restricted cash", "Assets held for sale", "Income taxes receivable | tax receivable"],
      corner: ["Contract assets | unbilled receivables | unbilled revenue", "Derivative assets"],
    },
  },
  {
    id: "current-liabilities",
    category: "Accounting",
    prompt: "Name a current liability on the balance sheet",
    answers: {
      mailroom: ["Accounts payable | AP | payables"],
      intern: [
        "Accrued expenses | accrued liabilities | accruals",
        "Short-term debt | current portion of long-term debt | short-term borrowings",
      ],
      analyst: [
        "Deferred revenue | unearned revenue",
        "Accrued wages | accrued salaries | wages payable",
        "Income taxes payable | taxes payable",
      ],
      vp: [
        "Dividends payable",
        "Interest payable",
        "Commercial paper",
        "Current operating lease liabilities | current lease liabilities",
      ],
      corner: ["Customer deposits", "Contract liabilities", "Derivative liabilities"],
    },
  },
  {
    id: "valuation-methods",
    category: "Valuation",
    prompt: "Name a valuation methodology",
    answers: {
      mailroom: ["DCF | discounted cash flow"],
      intern: [
        "Comparable companies | comps | trading comps | comparable company analysis | public comps",
        "Precedent transactions | precedents | transaction comps | deal comps",
      ],
      analyst: ["LBO analysis | LBO | leveraged buyout analysis", "52-week high/low | 52 week range"],
      vp: [
        "Sum of the parts | SOTP",
        "Dividend discount model | DDM",
        "Liquidation value | liquidation analysis",
        "Net asset value | NAV",
        "Analyst price targets | broker price targets",
      ],
      corner: ["Adjusted present value | APV", "Residual income model", "Replacement cost", "Real options valuation | real options"],
    },
  },
  {
    id: "equity-to-ev",
    category: "Valuation",
    prompt: "Name something you ADD to equity value to get to enterprise value",
    answers: {
      mailroom: ["Debt | total debt"],
      intern: ["Preferred stock | preferred equity | preferreds"],
      analyst: ["Noncontrolling interest | minority interest | NCI"],
      vp: [
        "Finance leases | capital leases",
        "Unfunded pension | underfunded pension | pension liabilities",
        "Operating lease liabilities | operating leases",
      ],
      corner: ["Out-of-the-money convertibles | convertible debt | convertible bonds", "Contingent consideration | earnouts"],
    },
  },
  {
    id: "fund-acquisition",
    category: "M&A",
    prompt: "Name a way a company can fund an acquisition",
    answers: {
      mailroom: ["Cash | cash on hand | balance sheet cash"],
      intern: ["Debt | new debt | borrowing", "Stock | issuing stock | equity | new shares"],
      analyst: ["Bonds | high yield bonds | issuing bonds", "Term loan | bank loan", "Revolver | revolving credit facility"],
      vp: ["Seller note | seller financing | vendor financing", "Earnout | earn-out", "Convertible notes | convertible bonds", "Mezzanine | mezz"],
      corner: ["Asset sale | divestiture | selling assets", "Rollover equity | rollover", "Preferred stock | preferred equity", "Sale-leaseback"],
    },
  },
  {
    id: "cost-synergies",
    category: "M&A",
    prompt: "Name a cost synergy in a merger",
    answers: {
      mailroom: ["Layoffs | headcount reduction | eliminating redundant employees | job cuts"],
      intern: ["Closing offices | facility consolidation | consolidating facilities | real estate consolidation"],
      analyst: ["Procurement savings | purchasing power | better supplier pricing | bulk purchasing"],
      vp: [
        "Eliminating duplicate corporate overhead | corporate overhead | public company costs",
        "IT consolidation | systems consolidation",
      ],
      corner: [
        "Tax synergies | using NOLs | NOL",
        "Lower cost of capital | cheaper financing",
        "Distribution consolidation | logistics savings",
      ],
    },
  },
  {
    id: "lbo-exits",
    category: "LBO",
    prompt: "Name a way a private equity firm can exit an investment",
    answers: {
      mailroom: ["Sale to a strategic | strategic sale | sell to a strategic buyer", "IPO | initial public offering"],
      intern: ["Secondary buyout | sale to another PE firm | sponsor to sponsor | SBO"],
      analyst: ["Dividend recap | dividend recapitalization"],
      vp: ["Continuation fund | continuation vehicle | GP-led secondary", "Merger with another portfolio company"],
      corner: ["SPAC | de-SPAC", "Direct listing", "Management buyout | MBO", "ESOP | sale to employees"],
    },
  },
  {
    id: "lbo-candidate",
    category: "LBO",
    prompt: "Name a characteristic of a good LBO candidate",
    answers: {
      mailroom: ["Stable cash flows | strong cash flow | predictable cash flow"],
      intern: ["Low capex | low capital expenditures", "Strong management | good management team"],
      analyst: [
        "Low existing debt | low leverage | underleveraged",
        "Market leader | strong market position | competitive moat | moat",
        "Recurring revenue | contracted revenue",
      ],
      vp: ["Hard assets for collateral | collateral | asset base", "Cost-cutting opportunities | operational improvements | inefficiencies"],
      corner: ["Clear exit path | multiple exit options", "Low working capital needs", "Non-core assets to sell | divisible assets"],
    },
  },
  {
    id: "cfi-items",
    category: "Accounting",
    prompt: "Name a line item in cash flow from investing activities",
    answers: {
      mailroom: ["Capex | capital expenditures | purchases of PP&E"],
      intern: ["Acquisitions | business acquisitions | purchase of businesses"],
      analyst: ["Purchases of investments | buying securities", "Sale of investments | proceeds from sale of investments"],
      vp: ["Proceeds from sale of PP&E | asset sales | sale of assets", "Divestitures | sale of a business"],
      corner: [
        "Capitalized software | capitalized software development costs",
        "Loans made to others | issuance of notes receivable",
        "Purchase of intangible assets | purchase of intangibles",
      ],
    },
  },
  {
    id: "cff-items",
    category: "Accounting",
    prompt: "Name a line item in cash flow from financing activities",
    answers: {
      mailroom: ["Issuing debt | debt issuance | borrowing", "Repaying debt | debt repayment"],
      intern: [
        "Dividends | dividends paid",
        "Share buybacks | stock repurchases | buybacks | repurchases",
        "Issuing stock | stock issuance | equity issuance",
      ],
      analyst: ["Revolver draws | revolver borrowings | revolver repayment"],
      vp: [
        "Debt issuance costs | financing fees",
        "Finance lease payments | capital lease payments",
        "Tax withholding on stock comp | net share settlement",
      ],
      corner: [
        "Distributions to noncontrolling interests | NCI distributions",
        "Proceeds from stock option exercises | option exercises",
        "Contingent consideration payments | earnout payments",
      ],
    },
  },
  {
    id: "opex",
    category: "Accounting",
    prompt: "Name an operating expense on the income statement",
    answers: {
      mailroom: ["SG&A | selling general and administrative", "Salaries | wages | compensation"],
      intern: ["R&D | research and development", "Rent", "Marketing | advertising"],
      analyst: ["Depreciation | D&A", "Stock-based compensation | SBC", "Insurance", "Utilities"],
      vp: ["Restructuring charges | restructuring", "Impairment charges | impairment", "Litigation expense | legal settlements"],
      corner: ["Acquired IPR&D | in-process R&D", "Amortization of acquired intangibles"],
    },
  },
  {
    id: "wacc-inputs",
    category: "Valuation",
    prompt: "Name an input you need to calculate WACC",
    answers: {
      mailroom: ["Cost of equity", "Cost of debt"],
      intern: ["Tax rate", "Risk-free rate", "Beta"],
      analyst: [
        "Equity risk premium | market risk premium | ERP",
        "Capital structure | target capital structure | debt to equity | weights",
      ],
      vp: ["Size premium", "Unlevered beta | levered beta | relevering beta"],
      corner: ["Country risk premium", "Cost of preferred stock | cost of preferred", "Company-specific risk premium | specific risk premium"],
    },
  },
  {
    id: "multiple-differences",
    category: "Valuation",
    prompt: "Name a reason two companies in the same industry trade at different EV/EBITDA multiples",
    answers: {
      mailroom: ["Growth | growth rate | higher growth"],
      intern: ["Margins | profitability", "Size | scale"],
      analyst: ["Risk", "Market share | competitive position"],
      vp: ["Capex intensity | capital intensity | reinvestment needs", "Return on capital | ROIC"],
      corner: [
        "Accounting differences | different accounting policies | IFRS vs GAAP",
        "Geography | country risk",
        "Cyclicality | position in the cycle",
        "Takeover speculation | M&A premium",
      ],
    },
  },
  {
    id: "ebitda-addbacks",
    category: "M&A",
    prompt: "Name an adjustment that bankers add back to get to Adjusted EBITDA",
    answers: {
      mailroom: ["One-time expenses | one-off costs | non-recurring expenses"],
      intern: ["Stock-based compensation | SBC", "Restructuring costs | restructuring"],
      analyst: ["Legal settlements | litigation costs", "Transaction costs | deal fees | M&A expenses"],
      vp: [
        "Excess owner compensation | owner salary normalization",
        "Run-rate cost savings | pro forma cost savings | synergies",
        "Sponsor management fees | management fees",
      ],
      corner: ["Pro forma acquired EBITDA | acquisition adjustments", "Pre-opening costs", "Unrealized FX losses | FX losses"],
    },
  },
  {
    id: "lbo-debt",
    category: "LBO",
    prompt: "Name a type of debt you might see in an LBO",
    answers: {
      mailroom: ["Term loan | bank debt | senior debt"],
      intern: ["Revolver | revolving credit facility | RCF", "High-yield bonds | junk bonds | senior notes"],
      analyst: ["Term Loan B | TLB", "Term Loan A | TLA", "Subordinated notes | sub notes | subordinated debt"],
      vp: ["Mezzanine | mezz", "Second lien | second lien term loan", "Unitranche"],
      corner: [
        "PIK notes | PIK toggle | holdco PIK",
        "Seller note | vendor note",
        "ABL | asset-based loan",
        "Delayed draw term loan | DDTL",
        "Bridge loan",
      ],
    },
  },
  {
    id: "covenants",
    category: "Capital Markets",
    prompt: "Name a covenant you might find in a credit agreement",
    answers: {
      mailroom: ["Leverage ratio | maximum leverage | debt to EBITDA"],
      intern: ["Interest coverage ratio | interest coverage | minimum interest coverage"],
      analyst: ["Fixed charge coverage ratio | FCCR", "Restricted payments | limits on dividends"],
      vp: [
        "Limitation on indebtedness | debt incurrence | incurrence covenant",
        "Limitation on liens | negative pledge",
        "Maximum capex | capex limit",
      ],
      corner: [
        "Change of control",
        "Asset sale sweep | asset sale covenant",
        "Excess cash flow sweep | ECF sweep",
        "Minimum liquidity",
        "Springing covenant",
      ],
    },
  },
  {
    id: "buyer-types",
    category: "M&A",
    prompt: "Name a type of buyer in a sell-side M&A process",
    answers: {
      mailroom: ["Strategic buyer | strategic | competitor"],
      intern: ["Private equity | financial sponsor | PE firm | sponsor"],
      analyst: ["Family office", "Sovereign wealth fund | SWF"],
      vp: ["Pension fund", "Infrastructure fund", "Management team | management buyout | MBO"],
      corner: ["SPAC", "Holding company | holdco | conglomerate", "Search fund", "ESOP | employees"],
    },
  },
  {
    id: "sellside-steps",
    category: "M&A",
    prompt: "Name a step or document in a sell-side M&A process",
    answers: {
      mailroom: ["Teaser", "CIM | confidential information memorandum | info memo"],
      intern: ["NDA | confidentiality agreement", "Buyer list | buyers list", "LOI | letter of intent"],
      analyst: [
        "Management presentation",
        "Data room | VDR | virtual data room",
        "IOI | indication of interest | first round bids",
      ],
      vp: [
        "Final bids | second round bids",
        "Due diligence | confirmatory diligence",
        "Purchase agreement | SPA | merger agreement",
      ],
      corner: [
        "Fairness opinion",
        "Quality of earnings | QoE",
        "HSR filing | antitrust approval | regulatory approval",
        "Process letter | bid procedures letter",
      ],
    },
  },
  {
    id: "lbo-returns",
    category: "LBO",
    prompt: "Name a way a private equity firm creates returns in an LBO",
    answers: {
      mailroom: ["Debt paydown | deleveraging | paying down debt"],
      intern: ["EBITDA growth | revenue growth | growth"],
      analyst: ["Multiple expansion | multiple arbitrage"],
      vp: ["Margin improvement | cost cuts | operational improvements", "Add-on acquisitions | add-ons | bolt-ons | buy and build"],
      corner: [
        "Dividend recap | dividend recapitalization",
        "Interest tax shield | tax shield",
        "Working capital optimization | working capital improvement",
        "Sale-leaseback",
      ],
    },
  },
  {
    id: "saas-metrics",
    category: "Valuation",
    prompt: "Name a metric investors use to value a SaaS company",
    answers: {
      mailroom: ["EV/Revenue | revenue multiple | price to sales"],
      intern: ["ARR | annual recurring revenue", "Revenue growth | growth rate"],
      analyst: ["Rule of 40", "Net revenue retention | NRR | NDR | net dollar retention", "Gross margin"],
      vp: ["LTV/CAC | LTV to CAC", "Magic number", "CAC payback | payback period"],
      corner: ["Gross revenue retention | GRR", "Burn multiple", "EV/Gross profit | gross profit multiple", "Free cash flow margin | FCF margin"],
    },
  },
  {
    id: "ib-groups",
    category: "Recruiting",
    prompt: "Name a product group at an investment bank",
    answers: {
      mailroom: ["M&A | mergers and acquisitions"],
      intern: ["ECM | equity capital markets", "DCM | debt capital markets"],
      analyst: ["Leveraged finance | LevFin", "Restructuring | RX"],
      vp: ["Financial sponsors | sponsors | FSG", "Liability management"],
      corner: [
        "Equity-linked | converts",
        "Shareholder activism defense | activism",
        "Private capital advisory | private placements | PCM",
      ],
    },
  },
  {
    id: "coverage-groups",
    category: "Recruiting",
    prompt: "Name an industry coverage group at an investment bank",
    answers: {
      mailroom: ["TMT | technology | tech"],
      intern: ["Healthcare", "FIG | financial institutions", "Consumer | consumer and retail"],
      analyst: ["Industrials", "Energy | natural resources", "Power and utilities | P&U", "Real estate | REITs | RGL"],
      vp: ["Infrastructure", "Business services", "Fintech"],
      corner: ["Aerospace and defense | A&D", "Chemicals", "Metals and mining", "Sports | sports finance", "Gaming | gaming and lodging"],
    },
  },
  {
    id: "dcf-assumptions",
    category: "Valuation",
    prompt: "Name an assumption that drives a DCF",
    answers: {
      mailroom: ["Revenue growth | growth rate", "Discount rate | WACC"],
      intern: [
        "Terminal growth rate | perpetuity growth rate | long-term growth",
        "Exit multiple | terminal multiple",
        "Margins | EBITDA margin | operating margin",
      ],
      analyst: ["Capex | capital expenditures", "Tax rate", "Working capital | change in NWC | net working capital"],
      vp: ["D&A as a percent of revenue | D&A", "Mid-year convention", "Projection period | forecast period length"],
      corner: ["Stub period", "SBC treatment | treating SBC as a cash expense", "Normalized terminal year | terminal capex equals D&A"],
    },
  },
  {
    id: "increase-fcf",
    category: "Accounting",
    prompt: "Name something that increases a company's free cash flow",
    answers: {
      mailroom: ["Higher revenue | revenue growth", "Higher profit | higher net income"],
      intern: ["Lower capex", "Cutting costs | lower expenses"],
      analyst: [
        "Collecting receivables faster | lower AR | reducing receivables",
        "Paying suppliers slower | stretching payables | higher AP",
      ],
      vp: ["Reducing inventory | lower inventory", "Lower taxes | lower tax rate", "Higher D&A tax shield | depreciation tax shield"],
      corner: ["Upfront customer billing | deferred revenue | customer prepayments", "Sale-leaseback", "Lower interest expense"],
    },
  },
  {
    id: "debt-vs-equity",
    category: "Capital Markets",
    prompt: "Name a reason a company might raise debt instead of equity",
    answers: {
      mailroom: ["Debt is cheaper | lower cost of capital | cheaper"],
      intern: ["Interest is tax deductible | interest tax shield | tax shield", "Avoid dilution | no dilution"],
      analyst: ["Stock is undervalued | low share price", "Keep control | retain control"],
      vp: ["Signaling confidence | signaling", "Stable cash flows to service debt"],
      corner: ["Discipline on management | agency costs | free cash flow hypothesis", "Pecking order theory"],
    },
  },
  {
    id: "dilutive-securities",
    category: "Valuation",
    prompt: "Name something that can increase a company's diluted share count",
    answers: {
      mailroom: ["Stock options | options", "Issuing new shares | equity offering"],
      intern: ["RSUs | restricted stock units | restricted stock", "Warrants"],
      analyst: ["Convertible bonds | convertible debt | converts", "Convertible preferred stock | convertible preferred"],
      vp: ["ESPP | employee stock purchase plan", "Stock dividend", "Stock-for-stock acquisition | issuing stock for M&A"],
      corner: ["PSUs | performance share units", "SARs | stock appreciation rights", "Earnouts payable in stock"],
    },
  },
  {
    id: "acquirer-stock-drop",
    category: "M&A",
    prompt: "Name a reason an acquirer's stock might drop when it announces a deal",
    answers: {
      mailroom: ["Overpaying | paying too much | high premium"],
      intern: ["EPS dilution | dilutive deal | dilution", "Too much debt | too much leverage"],
      analyst: ["Doubts about synergies | no synergies | bad strategic fit", "Integration risk"],
      vp: ["Paying with undervalued stock | issuing stock", "Regulatory risk | antitrust risk"],
      corner: [
        "Merger arbitrage selling | arb pressure | short selling by arbs",
        "Winner's curse",
        "Empire building | agency concerns",
        "Management distraction",
      ],
    },
  },
];
