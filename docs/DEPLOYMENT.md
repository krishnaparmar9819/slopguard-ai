# Deployment record

The recorded production build passed and reported static `/` and dynamic `/api/audit` routes. A live deployment URL, hosting account, public repository, and deployment timestamp are Not Recorded.

Local commands are documented in `README.md` and `SUBMISSION_CHECKLIST.md`. Demo mode avoids paid API calls. A public deployment should add access controls and usage limits before setting a server OpenAI key.

## Step 06

For a Render Node Web Service use Node 24, build with `npm ci && npm run build`, and start with `npm start -- -H 0.0.0.0 -p $PORT`. Keep the dynamic API on Node. Leave server API keys unset. Require HTTPS, restrict access, rate-limit requests and disable request-body logging before accepting private code. Test Floating request in static mode and confirm AI mode without a key offers recovery. No hosted deployment performed.

## Final review

Proposed demo name slopguard-ai. Use a [Render free web service](https://render.com/docs/free) only if available within free limits. Free instances can sleep. Decline paid upgrades. A public deployment exposes the homepage and audit endpoint. Configure no account-funded secret. The API caps bodies at 160,000 bytes and six source strings of 20,000 UTF-16 units each. Candidate cap is 24,000 units. ZIP extraction runs in the browser. The compiler reads installed standard declarations and uses CPU and memory per request. Measure concurrency and peak memory on the host, enforce request limits and restrict demo access. No hard process isolation or global rate limiter. Provider capacity unverified. Test static, missing-key fallback and ZIP after approval.
