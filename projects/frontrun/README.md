# Orunmila · Startup discovery frontend study

This folder contains a standalone Next.js prototype and a frontend specification based on Frontrun. The Reddit dashboard remains at the repository root. The two projects have separate dependencies and run independently.

**Ready for an original frontend.** We have a working example of the core journey from a feed signal to its sources, discovery history, company detail and daily report. The study covers 110 observations across 13 areas. Some describe gates or documented behavior rather than implemented features.

![Local prototype showing the feed with mock companies and trending accounts](preview.jpg)

## Run locally

From the repository root, using Node.js 24 and npm, run

```sh
cd projects/frontrun/frontend
npm ci
npm run dev
```

Open [the feed](http://127.0.0.1:3001/home) or [public entry](http://127.0.0.1:3001/welcome). Use sample inputs. No credentials or backend are required. `npm run offline` creates a standalone HTML demo. `npm run check` and `npm run build` check the types and build the static export.

## What to use

| Reference | What it covers |
| --- | --- |
| [Frontend walkthrough](frontend/README.md) | Mock behavior, test coverage and limitations |
| [Screen specification](research/SITE_SPEC.md) and [feature map](research/FEATURE_MAP.csv) | Routes, observed actions, documentation and confidence levels |
| [Design audit](research/DESIGN_AUDIT.md) | Typography, theme, component measurements, responsive layouts, motion and edge cases |
| [Discovery history](research/DISCOVERY_HISTORY.md) | Attribution, member access, independent dates, balance and acceptance checks |
| [Premium inventory](frontend/PREMIUM_SCREENS.md) | Visible gates and inaccessible interiors |

## How to adapt this for Orunmila

Start with one journey. Pick an investor or firm in Explore, inspect which startups they followed and when, open a company and return to the same list position. Then add search, saved items and reports. Keep following a source separate from saving a startup.

- [Shell and navigation](frontend/src/study.tsx) manage routing, dialogs and local state. [Shared controls](frontend/src/shared.tsx) and [styles](frontend/src/app) are the starting point for a new identity.
- [Feed and Explore](frontend/src/network.tsx) model source attribution and history. [Reports and Database](frontend/src/records.tsx) handle dates, selection and filtering.
- [Workspace](frontend/src/workspace.tsx) contains Chat, Saved, Settings and Team. [Public screens](frontend/src/public.tsx) contain the landing page, setup, editorial pages and documentation.
- [Mock fixtures](frontend/src/data.ts) support repeatable testing. Keep the mock version available while defining data sources, permissions and refresh behavior for a separate production implementation.

The prototype retains reference branding and sample imagery for comparison. Use original branding and cleared assets for an Orunmila launch. Authentication, AI responses, delivery, billing, invitations and outreach are simulations. The research did not establish the production backend, inaccessible paid layouts or live integration behavior. Original authenticated screenshots, account data and raw research exports are excluded from this public folder.
