# Data Model: 005 Lead prüfen

No entity, field, schema version, backup or response-format change (FR-017).

- `Lead.application.postalAddress` keeps its meaning and storage. New derived
  rule only: it is *differing* when it has street, postal code or city and is
  not equal to `Lead.company.address` under `sameAddress` (street, postal code,
  city; case- and whitespace-insensitive; country ignored).
- `letterAddress(lead)` is unchanged: a stored postal address still wins in the
  letter.
- The profile address (`Profile.street`, `postalCode`, `city`) is compared with
  the same rule before saving a postal address (FR-011); nothing is stored.
