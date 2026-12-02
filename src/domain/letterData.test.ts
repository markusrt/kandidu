import { describe, expect, it } from "vitest";
import type { Lead } from "./lead";
import {
  buildCoverLetterData,
  buildCvData,
  hasDifferingPostalAddress,
  type LetterFormatter,
  letterAddress,
  letterPosition,
  missingValues,
  salutationKind,
  sameAddress,
} from "./letterData";
import { sampleLead, sampleProfile } from "./testing";

const fmt: LetterFormatter = {
  longDate: (d) => `long(${d})`,
  shortDate: (d) => `short(${d})`,
  salutation: (kind, contact) => `${kind}:${contact?.lastName ?? ""}`,
  contactName: (contact) =>
    [contact?.salutation, contact?.title, contact?.firstName, contact?.lastName]
      .filter(Boolean)
      .join(" "),
};

describe("salutationKind", () => {
  it("needs a salutation and a last name", () => {
    expect(salutationKind({ salutation: "Frau", lastName: "Muster" })).toBe(
      "female",
    );
    expect(salutationKind({ salutation: "Herr", lastName: "Muster" })).toBe(
      "male",
    );
    expect(salutationKind({ salutation: "Frau" })).toBe("neutral");
    expect(salutationKind({ lastName: "Muster" })).toBe("neutral");
    expect(salutationKind(undefined)).toBe("neutral");
  });
});

describe("buildCvData", () => {
  it("fills personal data and formats the birth date", () => {
    const data = buildCvData(
      { ...sampleProfile(), birthDate: "2001-04-30" },
      fmt,
      "2026-11-30",
    );
    expect(data.Vorname).toBe("Erika");
    expect(data.Name).toBe("Erika Musterfrau");
    expect(data.Geburtsdatum).toBe("short(2001-04-30)");
    expect(data.Website).toBe("");
  });

  it("fills {Datum} with the given day, not the birth date (003 FR-003)", () => {
    const data = buildCvData(
      { ...sampleProfile(), birthDate: "2001-04-30" },
      fmt,
      "2026-11-30",
    );
    expect(data.Datum).toBe("long(2026-11-30)");
    expect(missingValues(["Datum", "Name"], data)).toEqual([]);
  });

  it("works without a profile", () => {
    expect(buildCvData(undefined, fmt, "2026-11-30").Name).toBe("");
  });
});

describe("buildCoverLetterData", () => {
  it("combines profile and lead data with motivation paragraphs", () => {
    const data = buildCoverLetterData(
      sampleProfile(),
      undefined,
      sampleLead(),
      "2026-10-18",
      fmt,
    );
    expect(data.Firma).toBe("Beispiel GmbH");
    expect(data.FirmaOrt).toBe("Beispielstadt");
    expect(data.Datum).toBe("long(2026-10-18)");
    expect(data.Briefanrede).toBe("female:Muster");
    expect(data.Ansprechpartner).toBe("Frau Dr. Eva Muster");
    expect(data.Motivation).toEqual([
      { Absatz: "Absatz eins." },
      { Absatz: "Absatz zwei." },
    ]);
  });

  it("uses the salutation override and the application postal address", () => {
    const lead = sampleLead({
      salutationOverride: "Liebes Team,",
      application: {
        channel: "post",
        postalAddress: {
          street: "Postfach 1",
          postalCode: "11111",
          city: "Post",
        },
      },
    });
    const data = buildCoverLetterData(
      sampleProfile(),
      undefined,
      lead,
      "2026-10-18",
      fmt,
    );
    expect(data.Briefanrede).toBe("Liebes Team,");
    expect(data.FirmaStrasse).toBe("Postfach 1");
    expect(letterAddress(sampleLead()).city).toBe("Beispielstadt");
  });

  it("fills {Stelle} from the lead, else the project, else the ad (FR-049)", () => {
    const stelle = (lead: Lead, position?: string) =>
      buildCoverLetterData(
        sampleProfile(),
        position === undefined ? {} : { position },
        lead,
        "2026-10-18",
        fmt,
      ).Stelle;
    const plain = sampleLead();
    const own = sampleLead({ letterPosition: "Kaufmann für Büromanagement" });
    expect(stelle(own, "Industriekaufmann")).toBe(
      "Kaufmann für Büromanagement",
    );
    expect(stelle(plain, "Industriekaufmann")).toBe("Industriekaufmann");
    expect(stelle(plain)).toBe("Ausbildung zum Industriekaufmann (m/w/d)");
    expect(letterPosition(plain, undefined)).toBe(
      "Ausbildung zum Industriekaufmann (m/w/d)",
    );
    // Blank values fall through instead of producing an empty {Stelle}.
    expect(stelle(sampleLead({ letterPosition: "  " }), " ")).toBe(
      "Ausbildung zum Industriekaufmann (m/w/d)",
    );
    expect(stelle(sampleLead({ letterPosition: " Eigene " }))).toBe("Eigene");
  });
});

describe("missingValues", () => {
  it("lists used placeholders that would stay empty", () => {
    const { contact: _dropped, ...rest } = sampleLead();
    const lead = { ...rest, motivation: " " };
    const data = buildCoverLetterData(
      sampleProfile(),
      undefined,
      lead,
      "2026-10-18",
      fmt,
    );
    expect(
      missingValues(
        ["Vorname", "AnsprechpartnerNachname", "Motivation", "Absatz", "Foo"],
        data,
      ),
    ).toEqual(["AnsprechpartnerNachname", "Motivation"]);
  });
});

describe("sameAddress and hasDifferingPostalAddress (005 FR-008)", () => {
  const company = {
    street: "Hauptstraße 5",
    postalCode: "54321",
    city: "Beispielstadt",
  };

  it("ignores case, whitespace and the country", () => {
    expect(
      sameAddress(company, {
        street: " hauptstraße  5",
        postalCode: "54 321",
        city: "BEISPIELSTADT",
        country: "Deutschland",
      }),
    ).toBe(true);
  });

  it("differs on any of street, postal code or city, also a missing part", () => {
    expect(sameAddress(company, { ...company, street: "Hauptstraße 7" })).toBe(
      false,
    );
    expect(sameAddress(company, { ...company, postalCode: "54322" })).toBe(
      false,
    );
    expect(
      sameAddress(company, { street: company.street, city: company.city }),
    ).toBe(false);
    expect(sameAddress(undefined, {})).toBe(true);
  });

  it("counts only a postal address with content that is not the company's", () => {
    const lead = (postalAddress?: object) =>
      sampleLead({
        application: {
          channel: "post",
          ...(postalAddress ? { postalAddress } : {}),
        },
      });
    expect(hasDifferingPostalAddress(lead())).toBe(false);
    expect(hasDifferingPostalAddress(lead({ country: "Deutschland" }))).toBe(
      false,
    );
    expect(
      hasDifferingPostalAddress(lead({ ...company, city: "beispielstadt " })),
    ).toBe(false);
    const other = lead({
      street: "Postfach 1",
      postalCode: "54321",
      city: "Beispielstadt",
    });
    expect(hasDifferingPostalAddress(other)).toBe(true);
    // The letter keeps using a stored postal address (SC-007).
    expect(
      letterAddress(lead({ ...company, street: "hauptstraße 5" })).street,
    ).toBe("hauptstraße 5");
  });
});
