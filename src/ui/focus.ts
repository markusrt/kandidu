import { useEffect, useRef } from "react";

/**
 * Ref callback that focuses an element once, when it appears. Its identity
 * is stable, so React does not call it again on re-renders (an inline arrow
 * would pull focus back on every render). Used where the control that opened
 * a confirmation disappears or gets disabled.
 */
export function focusOnMount(element: HTMLElement | null): void {
  element?.focus();
}

/**
 * Ref callback for an inline confirmation box: brings the whole box into
 * view when it appears (011 US1). A button inside it may have taken focus
 * just before (child refs attach first), which scrolls only that button into
 * view and can leave the box's lower edge outside. When a button inside took
 * focus first, a box taller than the window aligns its lower edge, so that
 * button stays in view. Stable identity, so re-renders do not scroll again.
 */
export function revealOnMount(element: HTMLElement | null): void {
  element?.scrollIntoView({ block: "nearest" });
}

/**
 * For an inline confirmation that replaces its opening button: `opener` goes
 * on that button; call `returnFocus()` when cancelling, and focus moves back
 * to the button once it is rendered again (never to `<body>`).
 */
export function useReturnFocus(open: boolean) {
  const opener = useRef<HTMLButtonElement>(null);
  const pending = useRef(false);
  useEffect(() => {
    if (open || !pending.current) return;
    pending.current = false;
    opener.current?.focus();
  }, [open]);
  return {
    opener,
    returnFocus: () => {
      pending.current = true;
    },
  };
}
