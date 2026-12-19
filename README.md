# Orunmila

This initial snapshot preserves the local Bazzly prototype and its existing branding. It uses browser storage. Queue actions are local and do not publish to Reddit. Treg is not integrated. The sample threads in snapshot.json are synthetic. Private workspace data, credentials and comparison screenshots are excluded.

## Local workspace

Use Node 24 or newer. Run npm ci, npm run build and npm start. Open http://127.0.0.1:3150/dashboard/onboarding/new to set up a project. The homepage and /agencies use locally saved public markup, assets and new interaction handlers. Sign-in and Google buttons open the local workspace directly. YouTube and informational links use external services.

Analysis reads a public HTTPS page for its name and description. Other suggestions are heuristics. Project data is saved in browser storage. The loopback server holds active monitoring jobs in memory. Export from Overview before clearing browser data. Use a single tab for edits. This build is for loopback use only.

In Opportunities, add a thread manually or import an RSS/Atom feed, a Reddit listing JSON or a JSON array with title, body, sub and url fields. Imports accept up to 100 new threads at a time. Use Load sample posts for examples. Autopilot applies the match threshold to new imports and prepares local AI drafts for review. It never sends DMs, publishes replies or makes purchases. No hosted identity, warmed accounts, SEO tracking, credit management or live billing. Secondary public pages remain external. Dashboard comparisons use signed-in captures and public documentation.

For local regression tests install Python Playwright and Chromium and run python3 qa.py with the production server running. Set CHROME_BIN for a custom browser. Tests use a fresh context and fetch public metadata for www.bazzly.ai. The review folder contains local test captures.

## Expanded workflow checks
Run python3 more.py after qa.py. The tests use separate browser profiles. Additional import fields include date (ISO timestamp), author, ups, comments, traffic (estimated visits per month), and kind. Google Traffic sorting uses supplied estimates. The minimum fit score and subreddit exclusions affect new imports. Optional lead automation creates local drafts using the DM template. Undo is available for five seconds after bulk dismissal or task cancellation. Product knowledge fields are local notes.

The live workflow descriptions used for comparison are https://www.bazzly.ai/help/setting-up-your-first-project, https://www.bazzly.ai/help/finding-and-acting-on-opportunities and https://www.bazzly.ai/help/understanding-the-reply-queue. Live posting, message delivery and paid queue states are outside this build.

First-project onboarding now follows the signed-in welcome form and invalid URL state observed in Firefox. Run python3 compare.py for local onboarding captures and validation checks. 

## Cal.com walkthrough
Run python3 sample.py after the other checks. The live comparison reached the referral question using the public Cal.com URL. The local project can be completed or skipped without billing. Suggestions use category-specific lists, including a scheduling example based on the signed-in walkthrough. Product text comes from public website metadata. Community sizes and moderation labels are static examples. The community picker accepts custom names without validating them with Reddit. The referral answer stays local. Monitoring starts only when you enable it.

## Signed-in dashboard comparisons
Open /dashboard and create a project to use the dashboard. Dashboard navigation supports direct URLs and browser history. Run dashboard.py for local comparisons. The snapshot.json fixture contains public Reddit titles, links and numeric metadata from the Cal.com walkthrough. It omits Reddit authors and post bodies. Use Import JSON / RSS to load these eight examples into a local project. Top-ranked threads and own-account threads are counted separately.

Brand Signals uses monitored and imported titles and bodies, basic keyword sentiment, and the last 30 days. Hidden mentions can be restored. Queue items are editable local drafts. Post, comment and upvote forms calculate estimates only. Referral payouts, trial management, automatic billing, real account provisioning, invites, hosted APIs, search ranking tracking and automated Reddit posting are unavailable. The assistant answers a few local project questions using rules. Autopilot prepares comments for matching imports and monitored posts. Project settings save as you edit. The local DM template accepts {name}, {product_benefit} and {post_problem_summary}.

The account comparison report is separate from this archive. Trial and balance are never copied into the local project. For private local testing only.

## Local AI and monitoring
Start Ollama on the same machine with the model llama3.2:3b available on port 11434. No hosted model service is used. Draft reply, revision, and Draft DM use the local model. Check facts and affiliation language before using text outside this app. The assistant panel uses rules.

In Project Settings, choose communities and search terms. Under Opportunities or Autopilot, open Monitor settings, select a source and frequency, then start monitoring. The default public archive sends only community names to Arctic Shift and may lag by a day or more. It reads up to 25 records per subreddit from ten communities. A separate Reddit source requires a valid REDDIT_READ_TOKEN for the official API. The optional Bazzly provider requires BAZZLY_READ_KEY or ~/.bazzly-local/read.key with read scope. It selects a project by URL hostname. No secrets are included in this archive. Do not expose this single-user localhost server to a network.

The server polls every 5, 15, 30 or 60 minutes and keeps up to 300 recent events per session. Check now has a 30-second cooldown. The poller stops after 24 hours without a connected browser or at process exit. Reopen the project to reconnect. Browser storage is finite. Use a single editing tab. Only enable monitoring for data you want stored locally. Stop monitoring before changing providers. Changes in the live source are not synchronized back to Reddit.

Enable local Autopilot to queue review drafts on incoming matches. The threshold, target and exclusion filters govern eligibility. Monitored batches generate up to three drafts per check, carrying pending items forward while active. Manual imports process eligible threads sequentially while the page remains open, up to the 100-thread import limit. Previously reviewed items are not posted automatically. AI drafts cost no Bazzly credits.

With the server running, run python3 monitor.py for a real archive scan and local model workflow. Run python3 repeat.py for repeated checks and node scheduler.mjs for a timer check using an accelerated clock. The integration checks use public sites and depend on current availability. Run tests sequentially.

The study key is separate from the monitor and excluded from this package. With a separately configured Bazzly read key, review matching settings before importing them locally. Import preserves the queue and Autopilot switch. See [JSON mapping and tests](JSON.md).

## Local queue and Autopilot verification

Run the production server on port 3150 with Ollama llama3.2:3b running locally. Install Playwright for Python and its Chromium browser. In a separate terminal run the following from this directory.

```sh
export FIXED_METADATA=1
python3 queueflow.py
python3 replyflow.py
python3 dmflow.py
```

The metadata fixture supplies sample product descriptions when external sites cannot be reached. Queue and reply tests use the local model. The DM monitor test replays synthetic events and checks template substitution and deduplication. Test results are included in the corresponding log files.

The signed-in reference queue was empty. Queued includes drafts and reviewed items. Posted or sent and Removed are filters only. No test sends messages, buys credits or submits Reddit content. Manual import jobs do not survive closing the page. The Autopilot model and pacing differ from the hosted service.

## Project settings and leads

Project Settings → Opportunities supports removing and adding community names, search queries and exclusions. Enter confirms a choice, arrow keys navigate suggestions and Escape clears the input. The separate bulk editor retains comma-separated import support. Suggestions come from a local list. The community picker accepts ten entries and the search picker accepts fifteen. Search counts reflect imported data only. The app does not run Google ranking searches.

Lead details show available evidence from the provider. Open “Why this lead matches” to inspect each linked discussion. Sorting, editing and removal are local. With the server and Playwright configured as above, run these checks.

```sh
export FIXED_METADATA=1
python3 settingsflow.py
python3 leadorder.py
python3 adapter.py
```

## Brand Signals and custom tasks

Use the following commands with Playwright Chromium, the production app on port 3150 and Ollama running locally.

```sh
export FIXED_METADATA=1
python3 signalsflow.py
python3 taskflow.py
```

Brand Signals tracks competitors from the project and counts matches in monitored and imported threads within 30 days. Hidden mentions can be restored from the dialog. This is a local keyword and sentiment estimate. No daily Bazzly scan runs here.

The custom-task picker supports post, comment and upvote URLs through the type query parameter. Draft reply uses the imported Reddit thread if it matches the link. Otherwise paste the discussion into Thread context. Draft generation runs on the local model. The order summary is an estimate. Add to queue stores local work and never purchases engagement or submits a live order.

## Account settings

Run `FIXED_METADATA=1 python3 accountflow.py` with the app on port 3150. This checks all six notification toggles, name persistence, tab navigation, browser history, invitation drafts, clipboard copying and the JSON export.

Team invitations are unsent local drafts. Roles describe the draft and grant no access. The JSON export omits those addresses and monitoring credentials. Notifications are preferences only. The MCP address belongs to Bazzly's hosted service. Copying the address does not connect an account. Billing and connected apps reflect local state only.

## Brand Signals snapshot import

In Brand Signals expand Import brand mentions and paste a JSON array. Each row needs a Reddit URL, title, sub, creation time in Unix milliseconds (created), and brand. Optional fields include body, reason, kind (Post or Comment), sentiment and discovered. A discovered row may omit brand. Use the same project name as the tracked brand. The snapshot remains in the current browser. No account snapshot is included with this source.

Run `FIXED_METADATA=1 python3 brandflow.py` to verify a synthetic 96-row import, duplicate handling, group filters, sentiment percentages, comment editing and queue persistence. The share of voice uses tracked mentions only. The competitor filter includes discoveries.

## Live Brand Signals

Enable live updates while a project is open. Checks run after each 5, 15, 30 or 60 minute interval and continue across dashboard tabs. Up to ten included communities are scanned for the latest 100 posts and 100 comments each. Matching runs locally. Archive coverage can lag by a day or more, and busy communities can have gaps. Full text and parent threads depend on source availability. The timestamp and failure counts show coverage. A temporary service error gets one retry.

For direct Reddit access configure REDDIT_READ_TOKEN on the server with read scope and select Reddit. Renew expired tokens yourself. Neither mode uses Bazzly credentials. Imported expanded account posts are browser-local. Keep private project data outside the source tree.

### Direct Reddit polling

Set REDDIT_READ_TOKEN in the local server environment before startup. Select Reddit OAuth in Brand Signals. The 15-second mode reads the newest 100 posts and 100 comments across the selected communities combined. This is polling, so listings can lag and high volume can cause omissions. The interval is measured from scan start with at least five seconds after a slow scan. Rate limits pause fast checks for five minutes. Missing or expired read access stops the monitor. No automatic fallback to the archive occurs. Longer intervals query each community separately.

The direct mode tests use synthetic OAuth responses and a controlled browser clock. Live direct access still requires a valid token.
