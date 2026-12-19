# Discovery history

A group and its members share a five-look budget. Each look opens seven days for one subject. Tracking, company detail access and longer history are separate permissions. The balances in the mock app live in the browser.

## What to preserve

- Give every subject its own history. A company can appear on different days across groups and members.
- Group rows show source attribution. Member rows remove the Followed by column. Keep the selected company and parent context when closing a detail view.
- Counts can change between preview and retrieval. Rendering a previously opened history must not debit the user again.
- Use stable identifiers. Display names can repeat across startup accounts. Show unknown attribution explicitly.
- Keep table controls accessible while the rows scroll. A locked history still displays its summary and available actions.

## Layout measurements

- At 1440 × 900 the group list viewport measured 1,017 × 360 CSS px. The row grid measured approximately 472 / 112 / 64 / 120 / 82 / 64 with 12px gaps and 14px horizontal padding. A typical row measured 50px high with 8px vertical padding, a 28px logo, a muted 11px handle and 11.5px day label. The card used #161619, a 12px inner radius and a 16px outer radius.
- At 962 × 686 the list was 564 × 360. A startup’s text measured zero available width even though the row still exposed its name through accessibility text. Keep a minimum name width and make secondary columns scroll or collapse in a research build.
- Member views occupied a centered 700px-wide shell with 24px viewport insets, #1F1F1F fill and a 20px outer radius at the wide viewport. The observed list area was about 667 × 475 with its own vertical scroll. Keep the profile and tracking controls accessible outside that scroller.

## Acceptance checks for the research build

- Exercise locked → loading → open for both a group and an individual. Never collapse a transient dash to a recorded zero. Refresh the visible parent balance on Close.
- Repeat redemption for one subject, then reload at zero. Existing access must survive in the same observation period. The sixth new subject receives a gate. An already tracked source retains free seven-day access.
- Test a startup shared by several sources with different displayed days. Keep one row per handle per view and independent labels for the parent and member. Include an absent website, an unknown sector, an overflow stack and an inaccessible source label.
- Treat group summary counters, company detail permissions, seven-day access, tracking status and longer-range access as separate state. Keep paid and untested actions inert.
