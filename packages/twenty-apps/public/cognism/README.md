# Cognism

**Turn a name into a full B2B profile — enrich any Person or Company with Cognism data.**

## ✨ What you get

- **People:** name, email, phone numbers, job title and LinkedIn on the standard fields, plus seniority, department, location, email quality, every phone number with its quality and do-not-call flags, skills, education, past companies, and job join, leave and title-change events
- **Companies:** name, domain, LinkedIn, revenue and headquarters address on the standard fields, plus description, type, founded year, headcount and size range, industries with their NAICS and SIC codes, technologies, office locations and phones, and hiring, funding, acquisition and IPO events
- **Run it anywhere** — from the command menu, as a workflow step, or straight from AI chat
- **Smart matching** — finds the right profile from a LinkedIn URL, email, Cognism id, or a name with its company, and only writes confident matches

## 💳 Billing

Cognism spends a credit on a person the first time it is matched, and nothing on misses or company matches, which use the search tokens of your subscription. The app bills Twenty credits the same way:

- **Matched person:** $0.25
- **Company, not found or skipped:** free

## 🔑 Setup

A server admin creates an application in Cognism under **Settings > M2M Connect**, then sets its `COGNISM_CLIENT_ID` and `COGNISM_CLIENT_SECRET` on the Cognism app. The secret is shown only once in Cognism.

## 🧭 How it works

The app calls Cognism's match API (`POST /persons/match` and `POST /companies/match`) once per record, five at a time, and gets the full profile back in the same response. Access tokens come from Cognism's client credentials flow and are refreshed when they expire.

Set **Minimum match score** on the workflow step or tool call to skip weak matches before they are written. Cognism's match score is raw and unnormalised, so pick the threshold from the scores the app stores in **Match Score**.

## 📋 Actions

| Action           | Object  | Trigger                            |
| ---------------- | ------- | ---------------------------------- |
| Enrich People    | Person  | Command menu, workflow, HTTP route |
| Enrich Person    | Person  | Workflow, AI tool                  |
| Enrich Companies | Company | Command menu, workflow, HTTP route |
| Enrich Company   | Company | Workflow, AI tool                  |

Each action takes an **Update fields** mode: overwrite existing values, fill only empty ones (the default), or return the data without writing it.

## 🔗 Linking people to companies

When an enriched Person has no Company, the app matches the employer Cognism returns by name, and creates the Company if none exists.
