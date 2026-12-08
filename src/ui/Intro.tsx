import type { ReactNode } from "react";
import { useMessages } from "./i18n";
import { Link } from "./router";

/**
 * What Kandidu does, its four steps, the terms it uses and what never goes
 * into the prompt (008 US1, FR-001, FR-002). On the start page without
 * projects it leads, with `action` as its one primary action; with projects
 * it lives on its own route.
 */
export function IntroContent({
  headingLevel,
  action,
}: {
  headingLevel: "h1" | "h2";
  action?: ReactNode;
}) {
  const m = useMessages();
  const t = m.intro;
  const Heading = headingLevel;
  const Sub = headingLevel === "h1" ? "h2" : "h3";
  return (
    <section className="card intro" aria-labelledby="intro-heading">
      <Heading id="intro-heading">{t.heading}</Heading>
      <p className="lead-text">{t.summary}</p>
      <Sub>{t.stepsHeading}</Sub>
      <ol className="intro-steps">
        {t.steps.map(([title, text]) => (
          <li key={title}>
            <strong>{title}</strong> {text}
          </li>
        ))}
      </ol>
      <Sub>{t.termsHeading}</Sub>
      <dl className="intro-terms">
        {t.terms.map(([term, text]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <p>{t.privacy}</p>
      {action}
    </section>
  );
}

export function Intro() {
  const m = useMessages();
  return (
    <>
      <IntroContent headingLevel="h1" />
      <p>
        <Link to={{ name: "home" }}>{m.intro.backHome}</Link>
      </p>
    </>
  );
}
