# Frontrun UI study

A local Next.js and React prototype based on the audited interface. All interactions use example data. The standalone HTML embeds the scripts, CSS, fonts and images.

## Try it

Run the local development server, or run npm run offline after installing dependencies and open **Frontrun-demo.html**. The initial screen is Home on the Free plan in dark mode.

1. Open **Explore**, search for a firm, open a member and redeem a mock seven-day look. The shared balance starts at five.
2. In **Notifications**, open a report, switch the chart between Day and Week, expand an archive, open a day and select rows.
3. Choose **Account → Preview plans → Preview Max**. Revisit the leaderboard, company details, Stealth, Accelerator, custom reports and Saved. CSV downloads contain only sample records.
4. Try a Chat prompt, then open the local thread. Use **Account → Settings** to change themes or reset the demo.
5. Click the wordmark for the public site. Use the sign-in entry to explore onboarding. **Account → Take the tour** replays the workspace tour.

The browser stores the mock plan, history and preferences locally under `frontrun-study-v1`. File and localhost sessions can have separate storage. Use sample inputs only. Reset demo clears this prototype's saved state.

## Run the source

Tested with Node.js 24 and npm. Run these commands from this frontend directory.

```sh
npm ci
npm run dev
```

Open [Home](http://127.0.0.1:3001/home) or the [public page](http://127.0.0.1:3001/welcome). Stop any existing instance on port 3001 before starting another.

- `npm run check` generates route definitions and checks TypeScript.
- `npm run build` creates a static export under `out/`. A static host should resolve extensionless paths to their HTML files.
- `npm run offline` creates a self-contained Frontrun-demo.html in the project directory with hash navigation.

## Screen map

| Area | Routes |
| --- | --- |
| Workspace | / and /home, /tracking (Explore), /reports (Notifications), /chat, /watchlist (Saved), /database, /developer, /settings, /team |
| Entry and tour | /welcome, /onboarding, in-app tour |
| Public examples | /fundraises, /trending, /sectors, /guides, /docs, /blog, /compare, /platform, /solutions, /company, /privacy, /terms |

src/study.tsx coordinates navigation, local state and stacked dialogs. See src/data.ts for fixtures, src/network.tsx for Home and Explore, src/records.tsx for reports and database, src/workspace.tsx for account tools, src/overlays.tsx for details and pricing, and src/public.tsx for public pages. Shared UI is in src/shared.tsx and styles are under src/app.

## Scope

- The walkthrough and screenshots guided the desktop and responsive layouts. Paid interiors and unavailable connector steps are inferred. See [Premium screens](PREMIUM_SCREENS.md) for observed gates and plan descriptions.
- This is a UI study. Chat uses scripted responses. Sign-in, billing, invitations, outreach, integration setup and delivery are simulated. There are no server endpoints, production credentials or database dependencies.
- Headline counts illustrate the reference design. Lists reuse seeded records. Public editorial, calendar, legal and help pages use representative content. Narrow-screen tables use horizontal scrolling. Tests used a desktop browser with desktop, tablet and phone-sized viewports.
- Brand imagery, icons and example avatars come from the [public Frontrun site](https://www.frontrun.vc/) or local packages. Names, associations and activity are illustrative. Branding and image rights remain with their owners. This is an independent interface study. Replace third-party imagery and branding for a standalone product. Bundled font and library notices are in licenses/.



## Frontend verification

The browser run used a separate local demo session at 1440 × 900, 768 × 1024 and 390 × 844. The Next.js preview was also checked on the Home route. The comparison gallery stays local because it includes authenticated reference screens.

| Area | Checks and scope |
| --- | --- |
| Feed and navigation | Source filter menu, empty search and recovery, locked continuation, light theme, Back scroll position and nested company dialog dismissal |
| Explore | Search and group navigation, 107-member VC roster, 56-member Hunters roster, shared five-look balance, tracked member access, exhaustion and persistence after reload |
| Chat | Timer, queue and cancellation, automatic advancement after stop, 16-step activity disclosure, selected results, background completion and local outreach preview |
| Notifications | Chart hover, selection, All and New tabs. December 17 has 25 total and 20 new entries in the sample workspace |
| Database | Calendar range, recalculated filter counts, saving and renaming a search |
| Account and public | Team price and validation, theme changes, deletion preview, five onboarding steps, seven tour steps, sign-in preview, meeting preview, docs navigation and keyboard search |

Use sample inputs. The chat simulator takes about 12 seconds per answer. Attachment thumbnails use local object URLs and last only for the current document. The demo retains filenames with the conversation. No real messages, credentials, attachments or meetings are sent.

The gallery is a visual comparison, not an assertion of pixel equality. Fixture content, account labels, image assets, narrow table layouts and the public site's animation and editorial content can differ. The original API/MCP destination and external connection flows could not be verified. Physical devices and live service responses were outside the browser test.
