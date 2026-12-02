# Quickstart: 005 Lead prüfen

Prerequisites: Node 24.21.0, pnpm 10.34.7, `pnpm install --frozen-lockfile`,
`pnpm exec playwright install --with-deps chromium`.

```sh
pnpm build
pnpm exec playwright test e2e/005-lead-pruefen-lesen.spec.ts
pnpm verify
```

Manual check (`pnpm preview --host 127.0.0.1 --port 4173`):

1. New project, any link, copy the prompt, paste
   `src/llm/fixtures/valid-review-lead.txt` as the answer, open "Beispiel GmbH".
   Expected: "Prüfen" shows links one per row, formatted research, no postal
   address fields (the stored one equals the company address), page at most
   about half as tall as before (SC-001).
2. "Bearbeiten" at "Bewerbungsportal", change the link, "Speichern", reload.
   Expected: new link shown, focus back on "Bearbeiten".
3. Release the lead (Anschreiben → Freigabe). Open "Prüfen". Expected: same
   view, no buttons, formatted texts, clickable links (SC-005).
