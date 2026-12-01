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
 * Template kinds whose own template no longer matches the state at release:
 * replaced or deleted since (003 FR-017). Empty while checking.
 */
export function useTemplateDrift(lead: Lead): readonly TemplateKind[] {
  const snapshot = useSnapshot();
  const { store } = useApp();
  const [changed, setChanged] = useState<readonly TemplateKind[]>([]);
  const released = lead.releasedTemplates;
  const { cv, coverLetter } = snapshot.templates;
  // biome-ignore lint/correctness/useExhaustiveDependencies: recompute when the templates or the release change
  useEffect(() => {
    let cancelled = false;
    const kinds = (["coverLetter", "cv"] as const).filter(
      (kind) => released?.[kind],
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
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [released, cv, coverLetter, store]);
  return changed;
}
