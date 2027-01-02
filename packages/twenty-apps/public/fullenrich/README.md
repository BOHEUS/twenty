# FullEnrich

Enriches Twenty People and Companies with [FullEnrich](https://fullenrich.com) contact and profile data.

## Features

- Select people, then run "Enrich with FullEnrich" from the command menu. A person with no LinkedIn URL but an email is also looked up by that email (reverse email lookup), which returns their profile.
- Select companies and run the same command to look each one up by its domain or LinkedIn URL. Companies known only by name are skipped, as the company lookup does not match on names.
- Fills the person's work email, personal email and phone number, plus their profile: headline, about, location, skills, languages, education, seniority, job function and employment history.
- Fills the linked company: description, industry, headcount, headcount range, company type, revenue range, specialties, founded year, headquarters address and office locations.
- Saves only emails FullEnrich rates deliverable or highly probable. Catch-all emails bounce more often, so they are skipped, although FullEnrich charges a credit for them.
- Never overwrites standard fields that already hold a value, such as name, job title or address: it only fills empty ones. Found emails and phones are added next to the existing ones, which stay primary. The app's own fields are refreshed on every run.
- Every field this app adds carries a `fullEnrich` prefix, so it never collides with a standard Twenty field or with another enrichment app's.
- All 27 fields are shown in a dedicated **Enriched (FullEnrich)** view on People and on Companies.

## How it works

Running the command menu item does not wait for FullEnrich. The `enrich` route splits the selected records into batches of 100 (the API's per-request limit), enqueues a background job per batch, and answers immediately. A batch holding people without a LinkedIn URL but with an email queues a second job for the reverse email lookup. Jobs are spaced to 30 requests per minute, leaving room for company lookups within FullEnrich's limit of 60. When FullEnrich is rate limited or down, the job tries again two minutes later, up to five attempts in total. A contact FullEnrich considers invalid is skipped without failing its batch.

FullEnrich answers asynchronously and calls the app's webhook back when a batch finishes. The webhook is unauthenticated, so every payload's `X-Signature-SHA1` HMAC is verified against the API key before anything is written. A rejected webhook is answered with an error status, so FullEnrich delivers it again. The webhook only queues the results: background jobs save up to 40 records each, five jobs per minute, to stay within the 500 API requests per minute that Twenty shares between all workspaces using the app. A record that cannot be saved is tried again every two minutes, up to five attempts, without holding back the others.

Company lookups take one call per company, so each selected company gets its own background job, spaced to 25 per minute and retried the same way. A large selection therefore takes a while: 1,000 companies need about 40 minutes.

Results only reach records the request itself named, and the company is only updated when the employer FullEnrich reports still matches the company the person is linked to in Twenty.

## Settings

| Variable | Purpose |
| --- | --- |
| `FULLENRICH_API_KEY` | API key from the [FullEnrich dashboard](https://app.fullenrich.com/app/), for this workspace. Also verifies incoming webhook signatures. Falls back to `FULLENRICH_ADMIN_API_KEY` when left empty. |
| `FULLENRICH_DATA_REQUIREMENTS` | Which contact data to request: work emails, personal emails, phones. Each selection is billed separately. |
| `FULLENRICH_REQUEST_CONSTRAINTS` | Skip a record that already holds all of the selected data. Empty means always enrich. |

`FULLENRICH_ADMIN_API_KEY` is a server variable rather than a workspace one: set it once on the instance and every workspace that has not entered its own key uses it.

## Getting started

Setup instructions live in [SETUP.md](SETUP.md).

## Learn more

- [Twenty Apps documentation](https://docs.twenty.com/developers/extend/apps/getting-started/quick-start)
- [FullEnrich API reference](https://docs.fullenrich.com/api/v2/general/introduction)
- [Discord](https://discord.gg/cx5n4Jzs57)
