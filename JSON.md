# Bazzly JSON field guide

The read-only study checked the key scope through GET /me and compared project credits before and after the requests. Both balances were 5. [Payload shapes](payload-shapes.json) preserves field names and observed JSON types. An empty array gives no evidence about its item structure.

## Live results

The account returned nine opportunities and one lead. The combined view showed seven opportunities. Two additional top-ranked posts belonged to communities where comments were paused. Treating those as Own account reproduced the observed counts. This rule is inferred and may differ on other projects.

| Observed fields | Local behavior |
| --- | --- |
| postTitle, postBody, postUrl, subreddit | Populate the thread and validate its Reddit link |
| postCreatedUtc, postScore, postNumComments | Convert seconds to milliseconds and keep Reddit votes separate from relevance |
| type, matchPercent, matchReason, llmClassification | Sort into Recent and Top-Ranked and display fit and category |
| threads.notRepliedTo[].subreddits | Use the group reason to identify paused communities and exclude them from automatic drafts |
| reddit_username, best_fit_score, lead_reasons | Deduplicate leads by username, convert 0.82 to 82%, show reason and linked post |
| discover_score_threshold, relevanceThreshold | Preserve 80 as a percentage and convert 0.85 to 85% |

The [published schema](https://www.bazzly.ai/openapi.json) also describes nested post fields. The adapter supports both shapes. The latest result window can miss matches at high volume. Empty live reply and DM queues left their populated behavior unverified.

Run `node contract.mjs` and `node shape-test.mjs` for synthetic contracts. With the clone on port 3150 and Playwright Chromium installed, run `python3 adapter.py` to exercise synthetic monitor results, filters, settings import and lead persistence. Onboarding reads public Cal.com metadata. No Bazzly credentials are required.
