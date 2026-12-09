# Feature Index

> Central tracking for all features. Updated by skills automatically.

## Status Legend
- **Roadmap** - `/init` done, feature identified in feature map, no spec file yet
- **Planned** - `/write-spec` done, full spec written, architecture not yet designed
- **Architected** - `/architecture` done, tech design approved, ready to build
- **In Progress** - `/frontend` or `/backend` active or completed, not yet in QA
- **In Review** - `/qa` active, testing in progress
- **Approved** - `/qa` passed, no critical/high bugs, ready to deploy
- **Deployed** - `/deploy` done, live in production

## Features

| ID | Feature | Description | Priority | Dependencies | Status | Spec | Created |
|----|---------|-------------|----------|--------------|--------|------|---------|
| PROJ-1 | Category Management | Create, edit and delete income and expense categories; a German default set is provided | P0 | None | Architected | [PROJ-1-category-management.md](PROJ-1-category-management.md) | 2026-12-09 |
| PROJ-2 | Transaction Management | Add, edit and delete transactions manually; list with a month filter | P0 | PROJ-1 | Roadmap | - | 2026-12-09 |
| PROJ-3 | Monthly Budget Planning | Set a monthly limit per category; copy budgets from the previous month | P0 | PROJ-1 | Roadmap | - | 2026-12-09 |
| PROJ-4 | Budget vs. Actual Dashboard | Spent vs. planned per category for a chosen month, with over-budget warnings | P0 | PROJ-2, PROJ-3 | Roadmap | - | 2026-12-09 |
| PROJ-5 | CSV Import with Column Mapping | Upload a bank CSV, map its columns, save the mapping, preview, skip duplicates | P0 | PROJ-2 | Roadmap | - | 2026-12-09 |
| PROJ-6 | Categorization Rules | Rules like "payee contains X → category Y", applied on import and on demand | P0 | PROJ-1, PROJ-5 | Roadmap | - | 2026-12-09 |
| PROJ-7 | Data Backup (JSON) | Export all data to a file and restore it from that file | P0 | PROJ-1, PROJ-2, PROJ-3, PROJ-5, PROJ-6 | Roadmap | - | 2026-12-09 |
| PROJ-8 | KPI Summary Tiles | Monthly income, spending, remaining budget and savings rate | P1 | PROJ-4 | Roadmap | - | 2026-12-09 |
| PROJ-9 | Spending Breakdown Chart | Each category's share of total monthly spending | P1 | PROJ-2 | Roadmap | - | 2026-12-09 |
| PROJ-10 | Income vs. Expense Trend | Monthly income and spending over 6–12 months | P1 | PROJ-2 | Roadmap | - | 2026-12-09 |
| PROJ-11 | Bank CSV Presets | Ready-made column mappings for common German banks | P2 | PROJ-5 | Roadmap | - | 2026-12-09 |
| PROJ-12 | Recurring Transactions | Fixed monthly items (rent, subscriptions) created automatically | P2 | PROJ-2 | Roadmap | - | 2026-12-09 |

**Recommended build order:** PROJ-1 → PROJ-2 → PROJ-3 → PROJ-4 → PROJ-5 → PROJ-6 → PROJ-7, then the P1 features (PROJ-8 to PROJ-10), then P2 (PROJ-11, PROJ-12).

## Next Available ID: PROJ-13
