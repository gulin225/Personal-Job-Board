# Job sources

The application uses public job-board endpoints intended for displaying published postings:

- Greenhouse: `GET https://boards-api.greenhouse.io/v1/boards/{boardToken}/jobs?content=true`
- Lever: `GET https://api.lever.co/v0/postings/{site}?mode=json`
- Ashby: `GET https://api.ashbyhq.com/posting-api/job-board/{boardName}`

No CAPTCHA, authentication, access control, or anti-bot mechanism is bypassed. Requests use HTTPS, a ten-second timeout, response-shape checks, and isolated provider error handling.

## Verified default boards

The default list in `lib/jobs/providers/eceFeeds.ts` was endpoint-verified on 2026-08-09. It contains verified Greenhouse, Lever, and Ashby boards for aerospace, robotics, hardware, semiconductor-adjacent, and software companies. The code list is authoritative; legacy database watchlist rows are ignored because older versions populated guessed ATS tokens. A successful endpoint does not guarantee it will always remain available or contain relevant openings.

Greenhouse does not expose a reliable original posting timestamp. For those jobs, date filters and labels use the first time this application discovered the posting. Lever and Ashby dates continue to use their published timestamps.

## Adding a company

1. Confirm the company actually uses Greenhouse, Lever, or Ashby.
2. Open the public JSON endpoint and verify it returns published jobs with the expected schema.
3. Add its display name, exact ATS token, and provider to `WATCHLIST_COMPANIES`.
4. Run a refresh and inspect the provider log and normalized records.
5. Add a parser test if the provider returns a field variant not already covered.

Do not guess an ATS token from a company name. Many major employers use Workday or custom career systems and will return 404 from these APIs.

The former Google News RSS aggregator was removed because it did not provide reliable canonical application data.
