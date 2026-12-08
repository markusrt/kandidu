import type { StepState } from "../domain/leadSteps";
import { useMessages } from "./i18n";
import { href, type Route } from "./router";

export interface Step {
  readonly key: string;
  readonly label: string;
  readonly to: Route;
  /** The step's own state (006, lead steps); without it the position counts. */
  readonly state?: StepState;
}

/** An unnumbered page below the steps, e.g. "Status und Verlauf" (006). */
export interface ExtraLink {
  readonly key: string;
  readonly label: string;
  readonly to: Route;
}

const STATE_CLASS: Record<StepState, string | undefined> = {
  done: "done",
  current: "next",
  open: undefined,
};

/** Accessible step navigation: an ordered list with the current step marked.
 * `top` keeps it above the content on wide screens too (009). */
export function Stepper({
  label,
  steps,
  current,
  top = false,
  extra,
}: {
  label: string;
  steps: readonly Step[];
  current: string;
  top?: boolean;
  extra?: ExtraLink;
}) {
  const m = useMessages();
  const index = steps.findIndex((step) => step.key === current);
  return (
    <nav aria-label={label} className={top ? "stepper stepper-top" : "stepper"}>
      {index >= 0 && (
        <p className="stepper-progress">
          {m.common.stepOf(index + 1, steps.length)}
        </p>
      )}
      <ol>
        {steps.map((step, i) => (
          <li
            key={step.key}
            className={
              step.state
                ? STATE_CLASS[step.state]
                : i === index
                  ? "current"
                  : i < index
                    ? "done"
                    : undefined
            }
          >
            <a
              href={href(step.to)}
              aria-current={i === index ? "step" : undefined}
            >
              <span className="stepper-number" aria-hidden="true">
                {step.state === "done" ? "✓" : i + 1}
              </span>
              <span>{step.label}</span>
              {/* FR-002: the state as text, not only as color or shape. */}
              {step.state && (
                <span className="visually-hidden">
                  {` (${m.lead.stepState[step.state]})`}
                </span>
              )}
            </a>
          </li>
        ))}
      </ol>
      {extra && (
        <p className="stepper-extra">
          <a
            href={href(extra.to)}
            aria-current={extra.key === current ? "page" : undefined}
          >
            {extra.label}
          </a>
        </p>
      )}
    </nav>
  );
}
