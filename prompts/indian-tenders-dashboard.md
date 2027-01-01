# Prompt: Indian tenders dashboard

Paste the text below into a new Claude Code session, ideally with a new empty GitHub repo. Fill in the parts in [brackets] first. Nothing in this repo uses it.

```text
Build a public dashboard of open Indian government tenders.

ABOUT ME
- Business: [what I sell, e.g. packaging, IT services, medical supplies]
- States I can supply: [all India / list]
- Tender value range: [e.g. ₹5 lakh to ₹5 crore]
- Used for: [my own bidding / a service for clients]

STEP 1: CHECK SOURCES BEFORE WRITING CODE
Check these, and suggest other official ones:
- Central Public Procurement Portal (eprocure.gov.in)
- GeM bids (bidplus.gem.gov.in)
- State eProcurement portals for my states
- Railways (ireps.gov.in) and Defence (defproc.gov.in)
- World Bank and ADB procurement notices for projects in India
- data.gov.in, for any official tender datasets or APIs

For each source, open the real pages and tell me:
- whether tenders are visible without a login or CAPTCHA
- what robots.txt and the terms of use say about automated access and reuse
- whether there is an official API, RSS feed or download
- how many open tenders it has, and which fields it shows

Prefer official APIs and feeds. Do not bypass CAPTCHAs, logins or blocks, and
do not use sites whose terms forbid it. If a site is blocked by your network
settings, ask me to allow it. Show me the results in a table with your
recommendation, then wait for my OK.

STEP 2: SCRAPER
- Start with the best 1 or 2 sources, then add more one at a time.
- Collect where available: tender ID, title, organisation, state/city,
  category, estimated value, EMD, tender fee, published date, closing date and
  time (IST), bid opening date, corrigendum status, source, official link.
- Leave missing values blank. Never guess them.
- Check that each source's filters really work and that results are open tenders.
- Remove closed tenders and duplicates. Re-check open tenders on every run,
  because corrigenda can change the closing date.
- Request pages slowly. If a source fails, keep its last good data and show
  that it is out of date.
- Group tenders into simple categories.
- Add tests for reading the pages, dates and rupee amounts (lakh/crore).

STEP 3: DASHBOARD
- Filters: category, state, organisation, source, value range, closing date
  (next 3, 7, 15, 30 days), published date and keyword search. Allow several
  choices in category, state and organisation.
- Totals: open tenders, new today, closing in 7 days, total estimated value
  (and how many tenders have no value listed).
- Charts by category and by state. Clicking a bar filters the list.
- Sortable table, closing soonest first, with days left clearly shown.
- Click a tender for full details and the official link.
- Download the filtered list as CSV.
- Show amounts in ₹ lakh/crore. Must work well on a phone.
- Show the source and last-updated time, plus a note to confirm all details on
  the official portal before bidding.

STEP 4: PUBLISH
- Refresh the data automatically [twice] a day with GitHub Actions.
- Host it on [Vercel / other]. Tell me if the plan allows business use.
- Test the live site as a logged-out visitor.

Keep the code simple. Tell me plainly what you could not get or verify.
```
