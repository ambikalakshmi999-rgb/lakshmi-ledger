# Lakshmi Ledger

A spending journal from ALK26. Tap a day to see the expenses behind its total, switch months to review earlier spending, and open Budgets to compare the selected month’s category totals with planned limits.

![Spending calendar at phone width](docs/mobile-workflow.png)

## Start a ledger

Use Node 24+. Set a temporary `APP_PASSWORD` (12+ characters) and run `node server.mjs user workspace-admin admin`. Clear that variable, run `npm start` and open http://127.0.0.1:3000. Use `.env.example` if you need a different database path or port.

Try a ₹150 grocery expense and a ₹1,000 Groceries limit using matching category names. The budget view shows ₹850 remaining. The journal sums rounded paise and shows dates as ledger days. The renewal list is ordered by recorded renewal date.

This is a manually entered INR ledger with per-account SQLite storage. It has no bank feeds, payments or automatic renewal reminders. Budget limits are reused across months. Samples have their own view. `npm test` exercises persistence and input validation.
