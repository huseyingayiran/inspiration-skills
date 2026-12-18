# Library rules: plan, errors and the image fallback

Shared by every PANO skill. Read it when a tool returns an error, `plan_required` or `capped`, when a result carries a `notice`, or when `get_image` fails.

## Plan and calls

- Every PANO account starts with a 14-day free trial of everything in Pro, with no card. After the trial, PANO needs Pro. On a trial or on Pro there is no call allowance.
- Keep runs lean anyway: every call costs time and context. Batch: `get_image` takes up to 6 ids, `get_inspiration` takes a list. Never loop one call per item.
- A result whose status is `plan_required` is not an error. It means the account's free trial has ended (reason `trial_ended`, with the date in `trial_ended_at` when known) and the account is not on Pro. Every tool answers this way until the account has Pro, so stop calling PANO tools at once and do not retry. Tell the user in plain words what the `message` says: the trial ended (give the date if there is one), PANO needs Pro to keep working, and nothing in their account is deleted. The connection stays as it is; they do not need to reconnect. If the result carries `upgrade_url`, give that link. Without one (some clients get none), say the account needs Pro and add no link of your own. Finish with what you already have and mark any step you could not run as skipped or unchecked.
- An older server version may answer with status `quota_exhausted` instead. Stop calling PANO tools, relay that result's `message` as written, and finish with what you already have. Do not describe it as a trial ending.
- A successful result may carry a `notice`, for example that the trial ends in 2 days. Pass it on to the user once, in one line, and keep working.
- A search result with `capped` set to true means the server clamped the results to a preview window, so there are no more pages to fetch. Do not page further; refine the query or filters instead.
- Zero results come back with `suggestions`. Retry once with one suggestion or with one filter removed, tell the user what you relaxed, then move on.
