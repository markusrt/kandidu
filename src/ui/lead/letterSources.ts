import { useEffect, useState } from "react";
import type { TemplateKind } from "../../domain/documents";
import type { Lead, ReleasedTemplates } from "../../domain/lead";
import { sha256Hex } from "../../files/hash";
import type { AppSnapshot, KandiduStore } from "../../storage/port";
import { activeTemplateBytes, activeTemplateTags } from "../files";
import { type Messages, useMessages } from "../i18n";
import { useApp, useSnapshot } from "../state";

/**
 * SHA-256 of the active template (own, else demo) of `kinds` (003 FR-016,
 * 008 FR-017). The demo bytes are deterministic, so their hash only changes
 * with the demo text.
 */
export async function activeTemplateHashes(
  kinds: readonly TemplateKind[],
  snapshot: AppSnapshot,
  store: KandiduStore,
  m: Messages,
): Promise<ReleasedTemplates> {
  const hashes: { coverLetter?: string; cv?: string } = {};
  for (const kind of kinds) {
    hashes[kind] = await sha256Hex(
      await activeTemplateBytes(kind, snapshot, store, m),
    );
  }
  return hashes;
}

/**
 * Why a template no longer matches the release: an own template changed,
 * the own template was removed (demo now), or an own template replaced the
 * demo (UX review S3). Hashes cannot tell a removed own template from a
 * demo text changed by an app update; both read as "ownRemoved".
 */
export type DriftReason = "changed" | "ownRemoved" | "ownAdded";
export interface Drift {
  readonly kind: TemplateKind;
  readonly reason: DriftReason;
}

/**
 * Template kinds the package still generates (no uploaded PDF) whose active
 * template no longer matches the state at release: an own template changed,
 * or the source switched between demo and own (003 FR-017, 008 FR-020). An
 * upload that wins is no drift; the package step reports it itself.
 */
export function useTemplateDrift(lead: Lead): readonly Drift[] {
  const m = useMessages();
  const snapshot = useSnapshot();
  const { store } = useApp();
  const [changed, setChanged] = useState<readonly Drift[]>([]);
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
      (kind) => released?.[kind] && !uploaded[kind],
    );
    if (kinds.length === 0) {
      setChanged([]);
      return;
    }
    const demo = { ...snapshot, templates: {} };
    void Promise.all([
      activeTemplateHashes(kinds, snapshot, store, m),
      activeTemplateHashes(kinds, demo, store, m),
    ])
      .then(([now, demoHashes]) => {
        if (cancelled) return;
        const drifts: Drift[] = [];
        for (const kind of kinds) {
          const then = released?.[kind];
          if (now[kind] === then) continue;
          const own = Boolean(snapshot.templates[kind]);
          const wasDemo = then === demoHashes[kind];
          const reason: DriftReason =
            own && wasDemo ? "ownAdded" : !own ? "ownRemoved" : "changed";
          drifts.push({ kind, reason });
        }
        setChanged(drifts);
      })
      // An unreadable template cannot be compared; the package reports it.
      .catch(() => {
        if (!cancelled) setChanged([]);
      });
    return () => {
      cancelled = true;
    };
  }, [released, cv, coverLetter, uploaded.coverLetter, uploaded.cv, store, m]);
  return changed;
}

/** One warning per drift; plain content changes share one sentence. */
export function driftMessages(drifts: readonly Drift[], m: Messages): string[] {
  const changed = drifts.filter((d) => d.reason === "changed");
  return [
    ...(changed.length > 0
      ? [m.gate.templateChanged(changed.map((d) => m.templates.kinds[d.kind]))]
      : []),
    ...drifts
      .filter((d) => d.reason !== "changed")
      .map((d) =>
        d.reason === "ownRemoved"
          ? m.gate.ownRemoved[d.kind]
          : m.gate.ownAdded[d.kind],
      ),
  ];
}

/**
 * Placeholder names of the active template; `undefined` while the demo is
 * still being inspected (008 research R4).
 */
export function useActiveTags(
  kind: TemplateKind,
): readonly string[] | undefined {
  const m = useMessages();
  const snapshot = useSnapshot();
  const { store } = useApp();
  const own = snapshot.templates[kind];
  const [demoTags, setDemoTags] = useState<readonly string[]>();
  // biome-ignore lint/correctness/useExhaustiveDependencies: the demo only depends on the catalog
  useEffect(() => {
    if (own) return;
    let cancelled = false;
    void activeTemplateBytes(kind, snapshot, store, m)
      .then((bytes) => activeTemplateTags(kind, bytes))
      .then((tags) => {
        if (!cancelled) setDemoTags(tags);
      })
      // The release loads the tags itself and reports the error (GateStep).
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [kind, own, m]);
  return own ? own.tags : demoTags;
}
