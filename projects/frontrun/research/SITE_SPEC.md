# Interface specification

This is a product research reference for the Orunmila frontend. The 110 items describe the reference product. Their labels distinguish tested flows, visible controls, documentation, access gates and unresolved paths. They are not a count of production features.

[Design measurements](DESIGN_AUDIT.md) · [Discovery behavior](DISCOVERY_HISTORY.md) · [Feature map](FEATURE_MAP.csv) · [Access limits](../frontend/PREMIUM_SCREENS.md)

## Reading the routes

Routes below refer to the original interface. The local version uses /welcome for the public page, /onboarding for setup and /home for the feed. Public slugs and some detail links use query parameters in the prototype. The app uses local mock data. API names describe related concepts only.

## Public site

### F001 · Entry and navigation

Public · /

A runner mark anchors the blue hero. How It Works and Pricing jump to sections. Sign In links to /?signin=1 or /?signup=1 in captured variants. The hero pairs a discovery claim with a moving network of avatars, a startup card and demo CTA.

### F002 · Evidence strips

Public · /

A horizontal round carousel compares discovery and announcement dates, then fund logos. A four-row recent list links to /fundraises/. Weekly rankings show logo, sector, date, tracked followers and a count.

### F003 · Product walkthrough

Public · /

Three illustrated stages explain sign-in, focus and results. Three further panels introduce discovery, founder lookup and outreach. Integration logos lead into the dark agent demo.

### F004 · Agent demo

Public · /

Question box with startup, stealth, accelerator and follow categories. Four capability tiles cover MCP, REST, webhooks and reports. Copy/setup and API-key CTAs are visible. No live setup tested.

### F005 · Plans and support

Public · /

Free, Pro and Max cards precede an FAQ accordion, founder contact options, meeting calendar, final dark CTA, newsletter and footer links. No meeting booked.

## Onboarding

### F006 · 01 Identity

Tested · /

?step=you. Upper-left runner and wordmark, fraction and blue progress bar on the right. First and last name share a row. Work email and referral source span both columns. Filled profile fields alone left Next disabled.

### F007 · Referral listbox

Tested · /

Nine single-select choices with icons. X, LinkedIn, Instagram, TikTok, Claude, ChatGPT, Google, A friend or colleague, Other. Scroll within the menu. Choosing one option enables Next.

### F008 · 02 Focus

Tested · /

?step=focus. Sector buttons in row order are AI, DevTools, Infra / Robotics, Hardware, Space & Defense / Fintech, Consumer, Crypto / Health, Bio, Energy. Progress counter changes from zero to four. A single sector enables Next without a stage.

### F009 · Multi-selection

Tested · /

The fourth choice disables all eight alternatives. Blue border and tint mark selected items. Separate Pre-seed, Seed and Series A+ buttons accept simultaneous selection. Back remains available.

### F010 · 03 Delivery

Tested · /

?step=deliver. Three stacked rows. Email is already On with the account destination. Slack and Telegram each have Connect. Settings hint, Show Me Startups and Back.

### F011 · 04 Personalized preview

Tested · /

?step=list. Blue textured full screen. Headline interpolates sectors and 200+ results over 30 days. White scroll area, green status dot, range pill and fading bottom. Logo, name, sector, truncated bio, tracked count and found date. Get new ones every day opens plans.

### F012 · 05 Plan comparison

Tested · /

?step=plans. Blue backdrop and dark three-column comparison. Free is current. Pro is outlined with a 7-day card trial at $99/month, Max is $199/month with 4x usage. Continue free opens /home. No trial started.

### F013 · 06 Guided tour

Tested · /

Seven steps with numbered progress, dots, Skip, Next and Back. Sequence is Home welcome, Tracking, Daily report, Feed, Database, Chat, then completion on Chat. Done returns to /reports. The final trial CTA is optional. Account menu exposes replay.

## Navigation

### F014 · Main destinations

Observed · Shared shell

Vertical sidebar in this order. Home, Explore, Notifications, Chat, Saved, Database, API / MCP. Icons and labels form a single active pill. An unread badge of one was present before the report visit and absent afterward.

### F015 · Account status

Observed · Shared shell

Bottom avatar, abbreviated display name, handle, Free badge, double chevron and usage line. Treat limits and counts as dynamic.

### F016 · Account popup

Tested · Shared shell

Dark menu floats above the account chip. Team, Settings, Take the tour, separator and Sign out. First two destinations opened. Replay was tested through Done. Sign-out was left untouched.

### F017 · Responsive shell

Tested · Shared shell

At 1440 CSS px the feed has an additional search/trending rail. At 962 it disappears. At 390 the left navigation becomes a 76 px icon strip. Database labels clipped at 390 after reload. Prefer a mobile filter sheet for a usable research build.

### F018 · Upgrade dialog

Gated · Shared shell

Lists, New folder and Create report each opened the same three-plan dialog. Current plan is disabled. Also shows demo, email sample, team setup and sales support. The signed-in demo link redirected to Reports. Closing leaves the source view intact.

## Home

### F019 · Feed

Observed · /home

Loading message then For You count, plus control, live-volume promotion, date row and vertically separated posts. A row combines logo, name, handle, account that followed, relative time, sector, description, overlapping avatars, public follower count and bookmark.

### F020 · Sector menu

Tested · /home

For You opens a scrollable checkbox menu with All sectors plus dynamic counts. Labels extend beyond onboarding, including Software, FinTech, Trading, DeFi, Stablecoins, RWA, DePIN and Payments. Store source labels separately from normalized sectors.

### F021 · Followers filter

Tested · /home

Radio menu defaults to Any. Under 100, 500, 1K, 5K or 10K describe the target account’s own audience.

### F022 · Followed by filter

Tested · /home

Any convergence or 2+, 3+, 5+ tracked accounts. Individual tracked handles with counts appear below. The metric describes the source network.

### F023 · Date filter

Tested · /home

Today by default. Last 7 days and Last 30 days are visible alternatives. A displayed option alone does not prove historical access.

### F024 · Search and reset

Tested · /home

The wide right-hand search filters the central feed. A query produced a no-match message, Clear filters and an input X. Reset restored the feed. Trending stayed separate.

### F025 · Trending 24h

Tested · /home

Rank, logo, company, optional sector and follow count. Show more expands five rows to ten. Show less reverses. Hide control and Terms, Privacy, Docs and API footer links are present.

### F026 · Paid feed and lists

Gated · /home

Plus opens Lists and the upgrade dialog on Free. Some rows show a limited description. The tour describes a one-day delay for Free although the UI displays minute labels. Do not infer exact freshness from either.

## Explore

### F027 · Tracking overview

Tested · /tracking

Explore opens Tracking. Search by account name, handle or firm. Explore Accounts and Leaderboard share a header. Your Sector List is built from the network and onboarding choices. Hovering stacked avatars reveals names. Tune Your List shows a lock. Search switches to a catalog with firms and a separate people table. See frames 118–125.

### F028 · Network catalog

Observed · /tracking

Cards show account counts, examples, avatar stacks and tracking summaries. The eight categories are VC Funds, Startup Teams, Labs, Research, Accelerators, Operators & Experts, Angels, Scouts & Hunters. Network snapshot showed 12,070 accounts.

### F029 · VC Funds drill-down

Tested · /tracking

?lane=vc. Back, breadcrumb, tracked count, account search, sector tabs, firm cards. Observed 3,230 accounts across 606 firms. Subsets include Generalist, Crypto, Deep Tech, AI, Software, Consumer, Fintech, Data & Infra, Bio / Health, Space / Defense and Robotics.

### F030 · Firm actions

Observed · /tracking

Logo, firm, headcount, number tracked and avatars. Preview and Track N are separate. Preview did not produce a stable detail panel in this session. Track N was not pressed.

### F031 · Leaderboard

Gated · /tracking

?view=leaderboard. Category selector and 30d / 90d / All Time. Columns for rank, account, list, startups followed, hit rate and first calls. First means earliest observed source followed later by two or more others. Exact hit-rate formula unavailable. Rankings require Pro.

### F032 · Startup Teams

Tested · /tracking

?lane=team. 3,362 accounts, 38 tracked. Grouped by organization. Sector tabs include AI, Data & Infra, Dev Tools, Fintech, Robotics, Software, Crypto, Consumer, Space / Defense, Deep Tech and Bio / Health. Track N can show the full headcount even for a partially tracked group.

### F033 · Labs

Tested · /tracking

?lane=lab. 3,403 accounts, 14 tracked. Frontier, Neolabs, Media and voice, Open source, Robotics, Bio and science and China tabs. Lab cards count people and tracked members separately.

### F034 · Research

Tested · /tracking

?lane=research. 193 accounts, one tracked. Crypto Research 116 and AI Research 77. Organizations include research teams and universities.

### F035 · Accelerator accounts

Tested · /tracking

?lane=accelerator. 371 accounts, six tracked. Generalist 271 and Crypto 100. This directory contains people associated with accelerators. The Database cohort view contains their startups.

### F036 · Operators & Experts

Tested · /tracking

?lane=operator. 249 accounts, one tracked. Crypto, AI, Robotics and Media tabs. A card can represent a topic or ecosystem as well as an employer.

### F037 · Angels

Tested · /tracking

?lane=angel. 111 accounts, one tracked. Generalist 103 and AI 8. Individuals appear directly with name, numeric indicator, optional bio and a Track action. No intermediate organization required.

### F038 · Scouts & Hunters

Tested · /tracking

?lane=scout. 90 accounts, four tracked. Crypto 58 and Generalist 32. Some cards are groups of one. Fully tracked groups show Tracking all.

### F039 · Group discovery history

Tested · /tracking

?lane=scout&firm=Hunters. The card body opens a third breadcrumb level. The lane total stays at 90, the group has 56 members. Placeholder dashes resolve to 39 today, 160 over 7 days, 712 over 30 days and 5,393 all time during the follow-up. Below the discovery table are member cards with separate Track controls.

### F040 · Individual discovery history

Tested · /tracking

A member card opens Discoveries by handle over the same route. Name, X profile link, group, time selector, startup count, Close and add-to-tracking action. The table shows startup, sector, followers, links and followed date. The group version adds Followed by.

### F041 · Free looks and longer windows

Gated · /tracking

The five seven-day looks were redeemed across two groups and three members. The allowance reached zero. Longer 30d, 6mo and All detail remained Pro-only. Already tracked members can have seven days free. See F101–F110.

### F042 · Custom accounts and import

Docs · /tracking

The guide describes a single handle field and pasting multiple handles separated by spaces, newlines or commas. Removing a tracked account frees a slot. The guide’s older category names differ from this session.

## Notifications

### F043 · Report library

Tested · /reports

Create report, Reports counter, Export. Startup reports include Your Sector Report and the Pro network report. Separate Stealth Founders and Accelerator Cohorts groups are Max previews. Counts at capture were 23 and 61 today, 84 displayed overall. The network archive and monthly history opened on Free. An older day masked the startup details. Library Export opened pricing. Stealth Founders opened external Max checkout and was exited without subscribing.

### F044 · Sector history

Tested · /reports

?rep=network opened the personal sector report despite its route name. All reports returns to the library. Summary chart has a 90-day label and Day / Week granularity. Legend groups sectors by color. This week expands to a table of dates, volume pills and top-sector chips.

### F045 · Daily report

Tested · /reports

A date opens a modal and adds report and day parameters in YYYY-MM-DD form. Skeleton rows precede results. Title uses weekday and month/day. Body shows company, handle, New badge, about text, followers, followed-by avatars, links and bookmark.

### F046 · Report controls

Observed · /reports

All and New counts. Sector select with per-sector counts. Sorting offers Most followed, Earliest, Most followers and Name. Search this report, Select, Export all, X and website links. Do not assume all displayed export actions succeed. Earliest, AI, New, empty search, Select all and Cancel were tested on the personal report.

### F047 · Selection mode

Tested · /reports

Select replaces header actions with Cancel and adds checkboxes. Bulk actions include CSV and Save companies. Cancel exits. No CSV was exported.

### F048 · Custom reports

Gated · /reports

Create report opens the upgrade dialog. Paid configuration in the delivery guide supports name, source list or for_you, sectors, follower ceiling, tracking minimum, daily/weekly cadence and connected channels.

### F049 · Schedules and runs

Docs · /reports

Delivery guide describes a 5 AM Eastern build and saved-report run history. List, create, read runs and delete operations exist. Verify each plan before scheduling.

### F050 · Combine and export

Docs · /reports

The guide describes combining days, filtering by sector and exporting handles, sectors, audience counts and tracking sources. Neither a combined-day result nor CSV column order was confirmed.

## Company detail

### F051 · Nested profile

Tested · Parent route plus ?company={handle}

Opening the name in a daily report preserves existing query keys and adds company. Profile overlays a dimmed report. Logo, name, sector tag, handle and description are visible. Escape first closes the profile, then the report. Parent navigation survives.

### F052 · Full company card

Gated · Parent route plus ?company={handle}

Pro prompt covers the detail area for team, funding and signals. Do not use masked data in the prototype. Sample data should illustrate locked and unlocked states separately.

### F053 · Founder resolution

Docs · Parent route plus ?company={handle}

The founder result includes role, X handle, LinkedIn, work history, previous companies, confidence, numeric score and evidence. A person may have several affiliations. Keep match quality per relationship.

### F054 · Funding

Docs · Parent route plus ?company={handle}

Nullable result with source, rounds, dates, amounts, company-level investors and lead investors. The example has a numeric investor count per round. A missing result means unknown. Preserve original source, date and amount type.

### F055 · Resources and signals

Docs · Parent route plus ?company={handle}

Resources cover site, X, GitHub, documentation, Discord, Telegram and other links. Signals contain buzz, sentiment, mention count, notable mentions and tracked accounts. Keep a dated observation for each reading.

## Database

### F056 · Startup list

Tested · /database

Startups, Stealth and Accelerator tabs. Scrollable filters and independent list. At capture the header showed 183 companies and Nov 19 to Dec 18. The free footer explicitly limited detail to the top 25 over seven days, with 158 additional entries. Separate range, total and visible count.

### F057 · Filter sources

Observed · /database

Your sectors radio plus the eight network categories from Explore. Presence radio group offers All, On X, LinkedIn and Website only. Sector checkboxes include names and counts. Sections collapse independently.

### F058 · Numeric filters

Tested · /database

Followers presets under 100, 500, 1K, 5K, 10K or custom minimum/maximum. Age under 30 days, 90 days, six months, one year or minimum/maximum days. Active count and removable chip appear. The under-100 chip appeared while a 261-follower row was still visible. Result filtering needs verification.

### F059 · Saved search

Tested · /database

Clear all and Save search begin disabled. A filter enables them. Save search replaces the rail footer with a name input, disabled Save when blank and Cancel. Cancel and Clear all tested. A temporary Robotics search was saved, cleared, reopened with 13 results, then deleted. The removed entry disappeared.

### F060 · Range picker

Tested · /database

Today shortcut or current interval. Calendar has previous/next month, shortcuts 7, 14, 30 days and All time, selected span, range summary and Apply. The display of a preset does not guarantee plan entitlement.

### F061 · Startup rows

Observed · /database

Wide columns are Startup, About, Followers, Flagged, Links and Save. Narrow layout omits About and Links. Flagged initially shows a descending arrow. Name, handle, logo, status and relative age are visible. Search field changes placeholder by tab.

### F062 · Bulk selection

Tested · /database

Select changes to Cancel. Select all on this page and individual checkboxes. Selecting one yields CSV and Save 1 startup with a caret. Canceled without saving. Export headers and output unverified.

### F063 · Stealth

Gated · /database

?tab=stealth. Search people, date controls, people count, blurred list and a Max card. Documented lanes are stealth, follow and convergence. Query filters include previous organizations, technical background, thesis similarity, minimum following and scope.

### F064 · Accelerators

Gated · /database

?tab=accelerator. Search companies, date controls and a Max card. The documented filters include program, batch, stealth, query and scope. Codes include yc, speedrun, spc, finc and zfellows. Obtain active codes from programs.

## Saved

### F065 · Folder gallery

Tested · /watchlist

Heading, total, guidance, light-blue All saved folder and dashed New folder tile. The folder title opens in place without changing the route. All saved aggregates every bookmark.

### F066 · Empty folder

Tested · /watchlist

Back to folders, title and total. The same field searches bookmarks or accepts an X handle or profile link. Blank input disables Add. Bell illustration and guidance invite saving from feed or adding directly. Manual Add showed a Pro requirement. The count stayed at zero.

### F067 · New folder

Gated · /watchlist

The New folder tile opened an upgrade comparison despite plan language about limited folders. No folder created. A saved-company folder is distinct from a source account list.

### F068 · Watchlist updates

Docs · /watchlist

The guide describes founder and round lookup, sector grouping, recent tracked follows and follow alerts. No company was added, so the populated view and alerts remain unverified.

## Chat

### F069 · Composer

Observed · /chat

New chat sidebar entry. Centered question heading, rotating example, image attachment, Founders toggle, Send disabled when empty and search indicator. A sample question returned three selectable company results. No image was uploaded. The Outreach chip submitted a second request immediately. It was stopped at one step. See frames 057–075.

### F070 · Founders mode

Tested · /chat

The Founders pill gains blue selected styling and pressed state. Second click restores default. Response format not measured.

### F071 · Prompt library

Observed · /chat

Search box, All 8, Starred 0, Companies 4, People 2, Funds 2. Cards show a question, longer prompt, category, star and Use. Topics cover weekly follows, small companies, acceleration, cohorts, stealth, founders, fund activity and overlap. Tested category filters, search, star and unstar. The final star count returned to zero.

### F072 · Prompting tips

Tested · /chat

Alternative tab recommends a time window and sector, a minimum number of tracked accounts, or an individual source or fund. No query runs on tab change.

### F073 · Grok integration

Unresolved · /chat

Learn more on the Grok Bot banner yielded an empty page on this session. Reload recovered Chat. Do not simulate a successful agent connection in the live account.

## Settings and teams

### F074 · Profile

Observed · /settings and /team

Dark and Light themes. Display name, X handle, login email and Save. Profile email also acts as default delivery destination. Light mode was tested across the workspace. Dark was restored.

### F075 · Report channels

Observed · /settings and /team

Connected count, alternate destination, Email reports switch, Telegram and Slack Connect. Default email already on, one of three connected. No integration changed.

### F076 · Outreach

Observed · /settings and /team

X DMs off with Enable and permission notice. LinkedIn described in helper text. No authorization attempted. Present drafting separately from sending.

### F077 · Export connectors

Observed · /settings and /team

Notion, Sheets, Affinity and Attio show connection status and Connect actions. No destination access granted.

### F078 · Billing and deletion

Observed · /settings and /team

Subscription label, tracked account usage and upgrade control. Free shows a usage meter and weekly summary copy. Danger zone describes deletion, data removal and cancellation. Action untouched.

### F079 · Team form

Observed · /settings and /team

Team name, plan selector, two-seat minimum, stepper and teammate email fields. Pro displayed $74.25/seat, Max $149.25/seat. Default total $148.50 monthly for two Pro seats. 25% discount shown. Submission disabled while incomplete. No team or invite created. Three Max seats displayed $447.75 monthly. The quote was reset to two Pro seats.

### F080 · Telegram destinations

Docs · /settings and /team

A private bot link starts pairing. The guide describes direct and group destinations, a notification toggle, a test message and removal per destination. Model multiple destinations per channel.

### F081 · Slack channel

Docs · /settings and /team

The user authorizes a workspace and chooses a destination channel. Track authorization, channel selection and delivery preference separately.

### F082 · Notion export

Docs · /settings and /team

After consent the service creates a database with a link from Settings. Choose scheduled pushes or send the latest report manually.

### F083 · Google Sheets export

Docs · /settings and /team

Google consent creates a workbook. Each new discovery appends a row to the connected sheet.

### F084 · Affinity export

Docs · /settings and /team

Key-based connection then list selection. Organization creation stays disabled until a target list is selected.

### F085 · Attio export

Docs · /settings and /team

Token-based setup followed by list selection and record creation. Represent authentication as a status only in the prototype.

### F086 · Export reconciliation

Docs · /settings and /team

Connected rows offer Auto, immediate push and disconnect. The guide says daily pushes skip existing companies and show added and skipped totals. Match keys are unspecified.

### F087 · Seat lifecycle

Docs · /settings and /team

A billing owner controls invitations, seat tier, renaming, removal, link copy and revocation. Members have separate workspaces. Existing accounts can accept an invite. The guide describes one team per user, a shared invoice and prorated changes. Invite charges and displayed discounts need checkout verification.

## Developer and automation

### F088 · Developer navigation

Unresolved · API / MCP and /docs

API / MCP from Chat and Team gave a blank panel without a working developer view. The dashboard documentation link restored the last normal destination. No key created. Use the reference links in the technical catalog for this area. The sidebar action from Home also produced a blank surface. Reload restored the screen.

### F089 · Brief and matching

Docs · API / MCP and /docs

Saved thesis and founder criteria feed the brief. Up to five thesis sentences, founder backgrounds, exclusions, technical filter, similarity, convergence and an exploration budget. GET profile can return no saved profile.

### F090 · Follows and scoring

Docs · API / MCP and /docs

Snapshot is a set at a point in time. New follows are changes since a boundary. Enriched follows add custom classification. Convergence groups multiple source handles per target. Trend, semantic search, account activity and similarity each use distinct scores.

### F091 · Tracking and rules

Docs · API / MCP and /docs

Track and untrack accounts. Lists hold source accounts. Scope may reference tracked sources, a specific list or the network where supported. Classification conditions can apply overrides, priority, tags and notes.

### F092 · Delivery events

Docs · API / MCP and /docs

Webhooks support new_follows, convergence, people and accelerators. Delivery records include attempt, status and latency. An optional signing secret enables HMAC-SHA256. Receive events separately from feed items.

### F093 · Agent tools

Docs · API / MCP and /docs

Hosted MCP and the package expose overlapping capabilities. The guide covers batch founder lookup, shared connections, drafting and confirmed sending as separate operations. Do not derive REST routes from tool names.

### F094 · Metering

Docs · API / MCP and /docs

API key header, allowance reset, cap, packs and refill settings. Check status, feature entitlements and endpoint-specific pagination. A GET may consume usage. No live API request or paid action was made.

### F095 · List management

Docs · API / MCP and /docs

Read lists or a single list. Create, edit metadata, delete, replace all members, or add and remove members incrementally. Keep replacement separate from incremental changes.

### F096 · Tags and notes

Docs · API / MCP and /docs

Tag an entity using its X identifier, list tagged records and delete by identifier. Keep user notes separate from automated classification rules.

### F097 · Composite enrichment

Docs · API / MCP and /docs

A company lookup can request included enrichment blocks. Individual lookups exist for founders, signals, resources and funding. Treat missing blocks separately from an empty result.

### F098 · Source similarity

Docs · API / MCP and /docs

An activity profile summarizes what a tracked account follows. Similar accounts suggest alternative sources based on overlaps. Retain the query handle, overlap and observation time.

### F099 · Outreach workflow

Docs · API / MCP and /docs

Check an existing connection or mutual follow, then draft a message referencing the discovery. Sending through X requires separate authorization and confirmation. Drafting alone has no send effect.

### F100 · Usage controls

Docs · API / MCP and /docs

Billing describes packs and the refill state. Buying a pack and enabling automatic refill are distinct paid actions. Status, usage, daily limits and balance belong in separate fields.

## Discovery history

### F101 · Shared allowance

Tested · /tracking → lane → firm → optional member

Hunters, two members, Andreessen Horowitz and one of its members reduced a single counter from 5 to 0. A group unlock leaves its untracked members gated. The two categories used the same counter.

### F102 · Group summary and refresh

Tested · /tracking → lane → firm → optional member

Inspect the member count, optional firm handle, Today, 7 days, 30 days and All time. A brief loading state replaces numbers with dashes during unlock. The VC firm’s seven-day count moved from 183 to 181. All 181 rows appeared. Keep both readings.

### F103 · Six-column group table

Observed · /tracking → lane → firm → optional member

Startup combines logo, name and handle. Sector can be a dash. Followers uses compact numbers. Followed by shows up to four avatars and overflow. Links contains X, optional website and a watchlist action. Followed is day-relative.

### F104 · Attribution limits

Observed · /tracking → lane → firm → optional member

The group avatar descriptions read @undefined. Preserve unresolved identities. 85 of 160 Hunters rows and 91 of 181 VC firm rows showed multiple source markers. The largest stacks indicated 11 and 19 respectively.

### F105 · Member detail

Tested · /tracking → lane → firm → optional member

A member opens a modal without changing the firm route. Its five-column table omits Followed by. The profile link, Close, time buttons and follow-up tracking action sit outside the rows. Member card numbers do not equal the observed weekly totals.

### F106 · Cross-view date differences

Tested · /tracking → lane → firm → optional member

Every one of the 91 individual rows, including seven tracked rows, matched its parent by handle. Five had a more recent group day. Store dates on each view and preserve their displayed precision.

### F107 · Company drill-down

Tested · /tracking → lane → firm → optional member

Selecting Sterling Labs in Hunters adds company=sterlinglabs while retaining lane and firm. Rich detail remained Pro-only. Escape returned to the group with four looks left. No extra look was spent.

### F108 · Reopen and reload

Tested · /tracking → lane → firm → optional member

Reopening Scout A kept the counter at three. After all five uses, a page reload preserved access to Andreessen Horowitz and Member B. Data refresh and grant duration are distinct. Cross-session expiry remains unknown.

### F109 · Already tracked access

Tested · /tracking → lane → firm → optional member

The tracked member Member A showed seven rows at one remaining and again at zero. The footer explained free access and showed Tracking. No debit occurred.

### F110 · Exhausted state

Tested · /tracking → lane → firm → optional member

At zero, a new untracked account showed 15 discoveries in the header, column labels, an exhausted message and Upgrade to Pro. Its rows remained covered. The separate add-to-tracking control was left untouched.
