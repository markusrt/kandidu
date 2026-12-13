import { type Ref, useId } from "react";
import { StorageWarning } from "./StorageWarning";

/** Labeled file picker; resets after each pick so the same file can be chosen again. */
export function FileField({
  label,
  hint,
  accept,
  disabled,
  primary = false,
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
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) onFile(file);
        }}
      />
      <p id={`${id}-hint`} className="hint">
        {hint}
      </p>
    </div>
  );
}
