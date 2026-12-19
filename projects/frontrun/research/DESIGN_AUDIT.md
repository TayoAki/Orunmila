# Design and interaction observations

[Component measurements](component-styles.csv) · [Responsive layouts](responsive-layouts.csv) · [Typography](type-scale.csv) · [Motion](motion.csv) · [Design tokens](tokens.json)

Frame numbers refer to the original study. The signed-in captures stay outside the repository.

## 1. Corrections and risks

| Priority | Browser observation | What to check in a future implementation |
|---|---|---|
| High | 390 px Database shows overlapping headings and only bookmark icons down the table. Both the first track and search input are 0 px. | Keep each name and search reachable at 320–480 px. Test the filter rail separately. Reproducing the clipping should be an explicit decision. |
| High | Plans leaves focus on Create report. Tab goes to the Reports tab behind it. Shift+Tab can reach the account trigger. Escape left Plans open on both desktop and narrow tests. Close returns focus to the body. | Check entry focus, containment, Escape and return to the opener. At the end of the mobile dialog the Close control has scrolled out of view. |
| High | The seven icon-only navigation buttons had empty accessible names in the browser tree. The Chat thread list also disappeared with the labels. | Check names independently of icon tooltips. Provide a reachable thread switcher at narrow widths. |
| High | API / MCP and Grok Learn more reproduced completely blank bodies. The originating paths remained /reports and /chat. Reload recovered each page. The identical blank frames document separate actions. | Specify a recoverable fallback. The actual integration screens remain unknown. |
| Medium | White text on the light Create report button measured **3.60:1** at rest and **5.06:1** on hover. The trial button has the same white-on-blue pair. | Resting 15 px and 13 px text falls below a 4.5:1 design target. Verify focus, normal and hover separately. Ratios use sRGB relative luminance of the flat colors. |
| Medium | A selected row checked its own control. The master checkbox did not expose a mixed state in the inspected tree. Escape retained selection mode. | Make partial selection and Cancel discoverable. Test whether selection survives changing filters before assuming it does. |
| Medium | The Team form exposed the name and teammate labels as individually spaced letters. Invalid email kept the action disabled without an explanatory error in the observed snapshot. | Review accessible names and explain the first invalid field. No submit attempt was made. |

The earlier Outreach submission remains a separate risk. A click submitted a request immediately during the previous audit. No prompt, outreach request or invitation was sent during this design pass.

## 2. How to read the evidence

- **122 additional frames**, numbered 300–439 with skipped duplicates and transient measurements. The register includes 389 images in total. Frames record the displayed region. Most exclude the bottom 96 px to omit the account footer. The Settings theme crops exclude personal fields.
- **161 named measurements** record CSS box coordinates and dimensions, hierarchy, display, padding, gap, edge styles, radius, shadow, background, font, spacing, opacity, outline, transform, motion and related properties. Coordinates are relative to the viewport at measurement time. A linked screenshot may be cropped or show an adjacent moment in a transition.
- **136 route and width combinations** use a 900 px viewport height in the responsive table. Additional screenshots use 844 px. Values reflect a resized desktop browser with subpixel rendering. A requested width sometimes rounded by one pixel. The table uses the observed width and excludes early resizing samples. Thresholds below are tested bounds. Blank CSV cells mean the measurement does not apply or was unavailable. Header names count elements with positive layout width, including clipped text.
- The style inventory contains **2,837 grouped style samples** from inspected frames. It records browser-computed CSS for viewport-intersecting elements, without page copy, field values or background image URLs. It can include underlying layers, inherited styles and intermediate colors. Use named controls for canonical states. The type and motion indexes include inherited font settings and instance-specific animation delays. These totals count observed variants, including different delays for the same animation.
- **Evidence order** for the signed-in app is the named live control, matching screenshot and then stylesheet declaration. Public marketing, first-run onboarding and the signed-in app have different defaults. Proposed starter styles elsewhere in the kit are historical suggestions. The following observations take precedence for the corresponding app surfaces.

## 3. Type, surfaces and spacing

### Typography by role

Each stack lists the first declared family. A computed stack alone cannot establish the exact installed font file. [Full font stacks and frame references](type-scale.csv) retain the fallbacks.

| Role | Family | Size / line, px | Weight | Tracking | Frame |
|---|---|---|---|---|---|
| Shell and article body | Inter | 15 / 21 | 400 | normal | 317 |
| Navigation | Inter | 17 / 23.8 | 400 → 600 selected | normal | 300 |
| Feed tab | Google Sans | 15.5 / 21.7 | 500 | −0.155 px | 317 |
| Notifications | Google Sans | 34 / 42.5 | 500 | −0.68 px | 300 |
| Chat question | Google Sans | 36 / 45 | 500 | −0.72 px | 393 |
| Tracking | DM Serif Display | 30 / 36 | 500 | −0.30 px | 372 |
| Database | DM Serif Display | 26 / 32 | 500 | −0.26 px | 349 |
| Settings | DM Serif Display | 28 / 35 | 700 | −0.28 px | 405 |
| Team | DM Serif Display | 26 / 33.8 | 700 | see CSV | 436 |
| Report row name / badge | Inter | 16 / 22.4 and 11 / 15.4 | 600 | normal | 303 |
| Radio options / removable chip | Inter | 13.5 / 18.9 and 12.5 / 17.5 | 400 | normal | 322 · 340 |
| Composer input | Inter | 16 / 22.4 | 400 | normal | 395 |

### Theme mapping

Alpha values are overlays on the local background. Preserve alpha when comparing layered controls.

| Surface | Dark | Light |
|---|---|---|
| Base / primary ink | #000000 / #FFFFFF | #F7F7F8 / #0B0C07 |
| Settings and Chat title | #FFFFFF | #09090B |
| Sticky feed header | 78% black | 78% white |
| Search surface | 9% white, 12% on focus | white, #E4E4E7 edge |
| Feed article hover | 3% white | 3.5% black |
| Database row hover | 4.3% white in sample | 3.5% black |
| Explore personal list | #1A1A1A | #F6F6F6 |
| Menu / profile / composer | #1A1A1A / #161616 / #222222 | white on all three |
| Create report | white with black type → #E8E8E8 | #3A87EA with white type → #2E6EC5 |
| Theme track | 6% white | 5% black |
| Disabled Send icon | #8A8A8A | 45% #0B0C07 |

### Geometry and depth

- Navigation uses 18 / 10 / 16 px outer padding, 44 px controls with 12 px leading and 18 px trailing padding. Hover adds 6% white. The active capsule uses 9% white. The compact controls measured 48 × 44.
- Feed has a 60 px sticky top bar with 8 px padding and a 22 px backdrop blur at 1.3 saturation. The 660 px column includes an edge, leaving about 659.2 px. Article padding is 16 / 24 / 8 with a 14 px gap. Highlights is 374 px including 24 px of left padding. The sticky search form is 350 × 48.
- Primary is 42 px high with 20 px inline padding. Export is 34 px with 14 px inline padding. Both have 999 px radius. The report badge uses a 14% white edge and #B4B4B4 text. Do not apply the CTA’s fill to the badge.
- Audience measures 200 × 279.7. Sectors measures 260 × 420. Account measures 200 × 186.6. Each uses 6 px padding, 18 px outer radius, 40 px rows with 12 px radius and 10 px inline padding. The audience shadow combines a 1 px 14% white ring and 0 16px 40px 60% black shadow. Light uses 8% black and 12% black respectively.
- Plans has a 24 px radius and 920 px maximum observed width. Its ring and 0 30px 80px shadow use 16% white and 50% black in dark, 8% and 18% black in light. Close is 34 × 34. The current and trial actions are 34 px high. The brand-blue trial uses a 0 8px 20px −10px blue shadow.
- Explore uses a 1,052 px grid inside a 1,100 px container. Personal cards have a 268 px observed minimum, 210 px height, 20 px padding, 24 px radius and 14 px grid gap. Differentiate these from the earlier network category cards. Saved uses 156 px folder tiles, with a 130 px high new-folder target and a 143.5 px high labeled folder.
- Database has 26 / 28 / 12 px header padding, 40 px tab controls and a table starting below the toolbar. The sticky table header measures 36 px. The first sample row measured 68 px with 10 px padding and 18 px radius. In selection mode that row measured 74 px. This is content-dependent. The calendar is fixed at 276 × 366.8 with 12 px padding, 20 px radius, 36 px day cells and a 34 px Apply control.
- Settings centers a 680 px column. The profile card uses 22 px padding, 18 px gaps and a 16 px radius. Fields are 52 px high. The segmented track is 199.5 × 48, with 4 px padding and 40 px tabs. The checked report switch measured 40 × 24 and was left unchanged.
- Team uses 42 px high fields with 10 px corners. The stepper buttons are 38 × 40.4. The final action is 46 px high. The team name went from 164 px wide to 249 px in the stacked layout.

## 4. Responsive behavior

| Area | Last smaller sample → first larger sample | Result |
|---|---|---|
| Workspace | 900 → 902 | Sidebar grows from 76 to 220. Home switches from fluid width to a 660 px feed. Reports inset increases from 16 to 40. |
| Home | 1258 → 1260 | Highlights appears at the 1259 sample and occupies 374 px. Resizing can briefly leave a different gutter. |
| Company opened from Home | 1258 → 1440 example | Fixed through 1259 in the drawer sweep. Sticky beside the feed from 1260. Width 385 at 1280, 545 at 1440, 705 at 1600. The floating panel caps at 420 and measures about 85% of the narrow viewport, including 332 at 390. This differs from the centered profile in other entry paths. |
| Explore | 720 → 722, 900 → 902, 912 → 914, 1194 → 1196 | One → two → one → two → three cards as usable space changes. At 320 and 390 the card kept its 268 px minimum. The search row moved below tabs between 660 and 650. |
| Plans | 760 → 762 | Stacked actions become a three-column row. At 390 × 900 the 370.4 × 880 panel contains 1,705 px of content. |
| Reports | 390 → 1440 | Library rows grow from 282 to the 1,100 px cap. The narrow chart is about 267 × 329. Legend and heading reflow above the plot. |
| Chat | 900 → 902 | The thread list returns and the composer shrinks from 740 to 668. The 36 px heading remains. At 390 the 409 px category strip occupies a 299 px horizontal scroll area. |
| Settings | 480 → 390 | The theme group moves to the left edge of the card body. At 320 the 199 px group is wider than the measured 151 px input. |

### Database grid

| Observed width | What changed |
|---|---|
| 320–446 | Startup track and search input are 0 px. 390 example |
| 448–470 | Startup gets positive width. Search remains 0 px. 448 example |
| 472–900 | Search starts at 2 px. Startup and Save are the only positive-width header labels sampled here. The 248 px rail is absent. 472 · 768 |
| 902–1090 | Both rails expand. Table width changes from 798 at 900 to 408 at 902. Flagged joins Startup and Save. |
| 1092–1228 | Followers appears. |
| 1230–1542 | About and Links become visible. The 1440 sample has six visible headings. |
| 1546–1600 | Sector appears at 1546. Followed by was also present at 1550 and above. Eight-column view |

These are sampled transitions with one account, browser scale and date window. The CSS grid and header visibility can change separately. Use the recorded track strings for exact samples. A physical phone, touch gestures and system text zoom were not tested.

## 5. Interaction sequences

| Surface | Trigger and observed result | Evidence |
|---|---|---|
| Library | Tab from the account trigger reached Create report, Reports, Export, then the first row. Create and row had 1.6 px blue outlines with a 1.6 px offset at this scale. The Reports tab showed a thinner white outline. | Button focus · Row focus |
| Feed hover | Moving over the 34 px bookmark tinted it with 7% white and tinted its parent article with 3% white. The feed header stayed at y=0 after scrolling. | Hover · Scroll |
| Feed search | Focus brightened the form. Typing revealed Clear search. After Enter the empty message appeared while Highlights remained. Escape retained the query. Clear search restored rows. | Focus · Typed · No matches |
| Followers | Opening set expanded and left focus on the trigger. Down did not enter the radio list. Tab reached the checked option. Hover tinted a row. Escape closed it and focus went to the body. | Open · Hover · Narrow |
| For You | AI replaced the all-sectors check, changed the count immediately and kept the menu open. Escape retained the selection. Remove AI restored the initial count. | Before · Checked · Token |
| Company | A feed name opened the company view. The partially obscured Signal section stayed behind the Pro layer. No unlocked Signal view was verified. Escape dismissed the narrow drawer. | Wide · Drawer |
| Explore | Hover raised the personal list by 2 px. An avatar grew from 30 to 32.4 and moved up about 4 px. A nonsense query yielded an account table with a no-match row. Leaderboard retained the locked preview. | Card · Avatar · Empty · Gate |
| Database | Network lists collapsed and reopened. Select introduced 22 px circular checkboxes. Checking one highlighted the row. Escape left selection active. Cancel restored the table. | Collapse · None · One |
| Calendar | Selecting another start date changed the draft footer. Right Arrow moved focus to the next day with a 2 px blue ring. Escape closed the calendar and retained the original range. | Range · Draft |
| Database search | An unmatched query first coexisted with the old rows, then showed a quoted empty message. Select disabled. Save search opened an inline name field with focus. Blank or whitespace kept Save disabled at 40% opacity. A name enabled it. Maximum length was 60. Escape closed the form without saving. | Query · Empty · Disabled · Enabled |
| Saved | The 44 px Add action stayed disabled for spaces, a lone @ and a two-word string. A sample handle and an X profile URL enabled it. Escape retained the URL. The field was cleared manually. No submission. | Blank · Invalid · Enabled · Mobile |
| Chat draft | Textarea height was 64, 93, 160 and 208 px for 1, 3, 6 and 14 short lines. At 14 lines the content measured 340 px and scrolled internally. Composer height reached 263. Clearing restored disabled Send. No message was submitted. | Focus · Short · Long |
| Chat library | Starred with zero items replaced all cards with a single hint. Right Arrow left the selected category unchanged. All restored the library. | Empty Starred · All |
| Theme | Opening the account menu left focus on the account button. Down kept it there. Settings offered Dark and Light. Switching affected the whole workspace. Dark was restored. | Menu · Hover · Light · Restored |
| Charts | Day hover displayed date, total and three sector rows. Week regrouped bars and changed the axis labels. Hover showed a date interval and total with three leading sectors. Day was restored. | Day · Week · Narrow |
| Team | Two seats on Pro is the initial quote. Fewer seats disabled. Tab from the team name reached Plan. An incomplete email left the submit control disabled. Both test fields were cleared. | Initial · Draft |

### Chart palette in the sampled sector report

| AI | Software | DevTools | Robotics | Security | Other |
|---|---|---|---|---|---|
| #9D7BF5 | #5B8DEF | #9AB8DB | #F2C46D | #74DCAE | #E57BB8 |

The weekly example rendered a 72.9 px wide stack. The narrow daily example had bars as thin as 1.6 px. A pointer could trigger the tooltip. Keyboard and touch access to individual bars remain unverified. Check other sector combinations before treating this sample as a global category map.

## 6. Motion and state feedback

Timings below are computed CSS durations or declarations. They describe the effect itself and exclude server wait time. Browser screenshots record individual frames. See [motion values by frame](motion.csv).

| Component | Timing and behavior |
|---|---|
| Report CTA, Export and sidebar | 160 ms background, ink and border transitions. Scale transition 120 ms. The earlier 260 ms proposal applies separately to setup. |
| Feed | Article background 180 ms. Bookmark color and background 150 ms. Audience trigger background and opacity 150 ms. |
| Popover | v4-menu-in, 320 ms, cubic-bezier(.34,1.4,.64,1), fill both. |
| Company drawer | v4-drawer-in, 420 ms, cubic-bezier(.22,1.2,.36,1), fill both. |
| Catalog | Card shadow and background 200 ms. Lift 300 ms and avatar transform 420 ms, both cubic-bezier(.22,1,.36,1). |
| Database | Row fill 160 ms. Skeleton shine repeats every 1.4 s ease-in-out with sampled 70 ms delay increments through 560 ms. Checkbox pop uses 320 ms cubic-bezier(.3,1.6,.4,1). |
| Report chart | Height and bottom animate 600 ms cubic-bezier(.22,1,.36,1), staggered 14 ms per index. Background color 160 ms. The last daily bar showed a 1.246 s delay. Read chart values after the bars settle. |
| Loading | Feed could show loading copy in two regions. Database used skeletons. Saved briefly showed the shell alone. Reports appeared before its counters. |

**Pressed states from the previously captured public stylesheet.** The browser did not return a verifiable pointer-down frame while the button was held. The stylesheet declares scale .97 on .stab-item, .96 on .stb-tab and .v4x-btn, .94 on .v4pr-close, .98 on enabled .v4pr-btn, and .90 on .bkp and .v4rv-tick. The checkbox pop progresses from .7 to 1.12 at 60% and then 1. These declarations do not establish the press scale of an unrelated control such as Create report. The stylesheet also disables skeleton shimmer, segment indicator motion and several bookmark effects under reduced motion. There was no operating-system reduced-motion test.

## 7. Remaining evidence gaps

| Area | What is available | What remains unverified |
|---|---|---|
| Account creation | Public sign-in, sign-up, first-run written notes and seven replay steps | One-time verification, errors and fresh first-run screenshots. The signed-in user had completed setup. No account was created or reset. |
| Paid flows | Trial gates, plan layout, masks, existing free history, empty folders, team quote | Paid company details and Signal, extended history, unrestricted rankings, populated folders, advanced exports, premium reports and billing completion |
| Integrations | Disconnected rows and repeatable blank-state evidence | OAuth consent, live connector status, API credentials, team administration and destructive confirmations |
| Edge conditions | Search empty states, invalid drafts, disabled controls, skeletons and transitions | Server failures, delivery notifications, exhausted Chat behavior, timed toasts, physical-device gestures, screen reader output, held-button frames and reduced-motion playback |
