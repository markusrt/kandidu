import { type ReactNode, type Ref, useId } from "react";
import { StorageWarning } from "./StorageWarning";

/**
 * Brings a new upload error into view: a picker tapped at the bottom of a
 * phone screen would otherwise show it below the fold (008 C3 review).
 * Focus stays put; role=alert announces it. Stable, so it runs on mount only.
 */
function revealError(element: HTMLDivElement | null): void {
  element?.scrollIntoView({ block: "nearest" });
}

/** Labeled file picker; resets after each pick so the same file can be chosen again. */
export function FileField({
  label,
  hint,
  accept,
  disabled,
  primary = false,
  error,
  storageWarning = true,
  inputRef,
  onFile,
}: {
  /** Lets the caller return focus to the picker, e.g. after a cancel. */
  inputRef?: Ref<HTMLInputElement>;
  label: string;
  hint: string;
  accept: string;
  disabled?: boolean;
  /** The picker is the page's or card's main action (008 FR-008). */
  primary?: boolean;
  /** Why the last pick was not taken, shown right below the picker (008 C3 S1). */
  error?: ReactNode;
  /** Warn before the upload when storage is almost full (FR-042). */
  storageWarning?: boolean;
  onFile: (file: File) => void;
}) {
  const id = useId();
  return (
    <div className={primary ? "field file-field primary" : "field file-field"}>
      {storageWarning && <StorageWarning />}
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-hint ${id}-error` : `${id}-hint`}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) onFile(file);
        }}
      />
      <p id={`${id}-hint`} className="hint">
        {hint}
      </p>
      {error && (
        <div id={`${id}-error`} role="alert" ref={revealError}>
          {error}
        </div>
      )}
    </div>
  );
}
