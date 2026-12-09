# Product Requirements Document

## Vision
A private, browser-only budget dashboard for people who want to check their monthly spending against a budget. Transactions come in by bank CSV import or manual entry, rules sort them into categories automatically, and one view shows each category's budget against actual spending. There are no accounts, no bank connection, and no data leaves the device.

## Target Users
**Individuals in Germany managing their personal finances.**

- **Needs:** A quick monthly answer to "where am I over budget?" without much manual effort.
- **Pain points:**
  - Banking apps show transactions but not budgets.
  - Spreadsheets take a lot of manual work every month.
  - Full budgeting apps are complex, cost money, or require bank access.

## Core Features (Roadmap)

| Priority | Feature | Status |
|----------|---------|--------|
| P0 (MVP) | Categories, transactions, monthly budgets | Planned |
| P0 (MVP) | Budget vs. actual dashboard | Planned |
| P0 (MVP) | CSV import with column mapping, plus categorization rules | Planned |
| P0 (MVP) | JSON backup export/import | Planned |
| P1 | KPI tiles, spending breakdown, income/expense trend charts | Planned |
| P2 | Bank-specific CSV presets, recurring transactions | Planned |

See `features/INDEX.md` for the detailed feature map.

## Success Metrics
- Used every month for at least 3 consecutive months.
- Importing and categorizing a month of transactions takes under 10 minutes.
- At least 80% of imported transactions are categorized automatically by rules.
- Categories over budget are visible at a glance on the dashboard.

## Constraints
- **Team & timeline:** Solo side project, about 4–6 weeks.
- **Budget:** Free tiers only (Vercel Hobby).
- **No backend:** data is stored in localStorage only. Data protection relies on a manual JSON backup (PROJ-7).
- **Locale:** German UI, EUR only, German number format (1.234,56 €) and dates (DD.MM.YYYY). CSV import must handle semicolon separators and decimal commas.
- **Design system:** None. Use Tailwind + shadcn/ui defaults.

## Non-Goals
- Bank API connections (PSD2, Plaid, finAPI, etc.)
- User accounts, authentication, or cloud sync
- Multiple users or shared/household budgets
- Multiple currencies or currency conversion
- Investment, asset, or net-worth tracking
- AI-based categorization
- Native mobile app
- English UI
