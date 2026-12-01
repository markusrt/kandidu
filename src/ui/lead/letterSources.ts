import { useEffect, useState } from "react";
import type { TemplateKind } from "../../domain/documents";
import type { Lead, ReleasedTemplates } from "../../domain/lead";
import { sha256Hex } from "../../files/hash";
import type { AppSnapshot, KandiduStore } from "../../storage/port";
import { useApp, useSnapshot } from "../state";

/** SHA-256 of the person's own templates of `kinds` (003 FR-016). */
export async function ownTemplateHashes(
  kinds: readonly TemplateKind[],
  snapshot: AppSnapshot,
  store: KandiduStore,
): Promise<ReleasedTemplates> {
  const hashes: { coverLetter?: string; cv?: string } = {};
  for (const kind of kinds) {
    const record = snapshot.templates[kind];
    if (record)
      hashes[kind] = await sha256Hex(await store.readFile(record.fileId));
  }
  return hashes;
}

/**
 * Template kinds the package still generates (own template present, no
 * uploaded PDF) whose template no longer matches the state at release (003
 * FR-017). A deleted template or a winning upload is no drift; the package
 * step reports those itself.
 */
export function useTemplateDrift(lead: Lead): readonly TemplateKind[] {
  const snapshot = useSnapshot();
  const { store } = useApp();
  const [changed, setChanged] = useState<readonly TemplateKind[]>([]);
  const released = lead.releasedTemplates;
  const { cv, coverLetter } = snapshot.templates;
  const uploaded = {
    coverLetter: Boolean(lead.coverLetterPdf),
    cv: snapshot.documents.some((d) => d.role === "cv"),
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: recompute when the templates or the release change
  useEffect(() => {
    let cancelled = false;
    const kinds = (["coverLetter", "cv"] as const).filter(
      (kind) => released?.[kind] && snapshot.templates[kind] && !uploaded[kind],
    );
    if (kinds.length === 0) {
      setChanged([]);
      return;
    }
    void ownTemplateHashes(kinds, snapshot, store)
      .then((now) => {
        if (!cancelled) {
          setChanged(kinds.filter((kind) => now[kind] !== released?.[kind]));
        }
      })
      // An unreadable template cannot be compared; the package reports it.
      .catch(() => {
        if (!cancelled) setChanged([]);
      });
    return () => {
      cancelled = true;
    };
  }, [released, cv, coverLetter, uploaded.coverLetter, uploaded.cv, store]);
  return changed;
}
