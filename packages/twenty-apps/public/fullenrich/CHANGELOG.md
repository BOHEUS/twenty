# Changelog

All notable changes to this application are documented in this file.

## 0.1.0

- Enrich people and their linked company with FullEnrich from the command menu.
- Enrich companies by domain or LinkedIn URL from the command menu.
- Look up people without a LinkedIn URL by their email.
- Show the enriched fields in dedicated **Enriched (FullEnrich)** views on People and Companies.
- Keep existing standard values: only empty fields are filled, and found emails and phones are added next to the existing ones.
- Pace requests within FullEnrich's rate limit and retry when it is unavailable.
- Verify the `X-Signature-SHA1` HMAC on incoming FullEnrich webhooks before writing any record.
