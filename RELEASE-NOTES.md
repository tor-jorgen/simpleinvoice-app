## 1.3.0 (2026-12-07)

- Added new component: CollapsibleTextField
- Possible to add a comment (in a collapsible field) when storing data
- Fixed filtering of active/inactive items
- Switched to pnpm package manager (instead of npm)

## 1.2.0 (2026-08-23)

- Possible to bulk edit invoices in the "Register Invoices" page. Currently, only the status field can be updated
- Possible to add a comment when doing a bulk update. Comment will be saved in audit trail
- Several invoices can also be selected in the "Open Invoices" page and opened in the "Register Invoices page"
- Set focus on the "Add Line" button in the "Register Invoices page" if the last line was deleted
- Possible to edit status as long as it is not in a final status
- Tags can always be edited, no matter what the status is

## 1.1.1 (2026-06-02)

- Temporary fix for pagination. Pagination works, but does not stop when we reach end of data

## 1.1.0 (2026-05-14)

- Show selected invoice in "Register Invoices" when opening it from "Open Invoices"
- Possible to load all invoices when a limited set of invoices was loaded initially
- Possible to view non-editable invoices
- Show imported household in "Register Households" when importing only one household from "Maintenance"
- Possible to load all households when a limited set of households was loaded initially
- Added more tool tips
- Layout fixes
- Sonar fixes
- Bug fixes

## 1.0.1 (2026-02-21)

- Converted to TypeScript
- Possible to store default currency and default tax percentage
- Fixes

## 1.0.0 (2025-10-25)

- First version
