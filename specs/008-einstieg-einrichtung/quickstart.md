# Quickstart: validate 008-einstieg-einrichtung

## Prerequisites

Node 24.21.0 first on `PATH`, pnpm 10.34.7, Playwright Chromium.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm preview --host 127.0.0.1 --port 4173
```

## Checks

```sh
pnpm test src/domain/documents.test.ts src/domain/setup.test.ts src/files/demoTemplates.test.ts
pnpm build && pnpm test:e2e e2e/008-demo-pdf.spec.ts     # C1
pnpm build && pnpm test:e2e e2e/008-start.spec.ts        # C2
pnpm build && pnpm test:e2e e2e/008-setup.spec.ts        # C3
KANDIDU_E2E_PORT=4191 pnpm verify
```

## Scenarios

1. **Demo run (US5, SC-007)**: empty browser → fill profile → new project →
   paste the `valid-plain` response → open the lead → Freigabe shows both
   documents from the demo templates and the demo CV warning → tick, release →
   Paket → ZIP. The PDF contains the company, the person's name, and today's
   long date on every page.
2. **Switch after release (FR-020)**: release with demos, then upload an own
   cover letter template → Freigabe and Paket show "Seit der Freigabe wurde die
   Vorlage geändert: Anschreiben"; the package uses the own template.
3. **No engine (US5 scenario 5)**: same with `crossOriginIsolated` false and no
   service worker → release lists the missing PDFs; the package download is
   disabled with the no-engine notice.
4. **Start page (US1, US2)**: empty → intro and setup list, one primary
   action; profile only → CV open with both ways named; own CV template → CV
   done; demo + uploaded CV PDF → CV done, cover letter "empfohlen"; profile +
   CV done → no setup block; delete the CV PDF → block is back.
5. **Templates (US3)**: demo card → numbered steps, download primary; after
   download, upload primary; own template → state first, "Vorlage ersetzen"
   primary, placeholders collapsed.
6. **Profile, CV step, prompt (US4)**: PLZ and Ort in one row; "Speichern
   und weiter" opens Vorlagen and shows "Gespeichert." there; own CV
   template → CV step "Lebenslauf (PDF optional)"; after copying the prompt,
   one sentence says what to do in the model and what comes back.
7. 360 px and keyboard for every screen above; axe has no serious findings.
