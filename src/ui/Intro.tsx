import { useMessages } from "./i18n";
import { Link } from "./router";

/**
 * What Kandidu does, its four steps, the terms it uses and what never goes
 * into the prompt (008 US1, FR-001, FR-002). On the start page without
 * projects it leads in a compact form; the full text with the terms lives on
 * its own route.
 */
export function IntroContent({
  headingLevel,
  compact = false,
}: {
  headingLevel: "h1" | "h2";
  /** Start page: the terms move to the intro route (C2 review S2). */
  compact?: boolean;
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
      {!compact && (
        <>
          <Sub>{t.termsHeading}</Sub>
          <dl className="intro-terms">
            {t.terms.map(([term, text]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <p>{t.privacy}</p>
      {compact && (
        <p>
          <Link to={{ name: "intro" }}>{t.more}</Link>
        </p>
      )}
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
