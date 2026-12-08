# Quickstart: validate 006

Prerequisites: Node 24.21.0, pnpm 10.34.7, `pnpm install --frozen-lockfile`,
`pnpm exec playwright install --with-deps chromium`.

```sh
pnpm test src/domain/leadSteps.test.ts src/domain/lead.test.ts src/storage
pnpm build && pnpm test:e2e e2e/006-lead-ablauf.spec.ts
pnpm verify
pnpm preview --host 127.0.0.1 --port 4173
```

Manual check (test data only, fixture `valid-review-lead`):

1. New lead in review: open each step; "Freigabe" never shows as done; "Paket"
   names the reason and leads to the release. (US1)
2. Release the lead, then mark it sent in "Status und Verlauf"; the stepper
   shows Prüfen–Paket done and Vorbereitung next on every page; undo the change
   and Paket is next again. (US1, US3)
3. Enter an onsite invitation without place; "Vorbereitung" shows the date
   and the company address labeled as such; write a note, reload, it stays;
   export and import a backup, it stays. (US2)
