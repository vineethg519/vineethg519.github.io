# Vineeth Gajula — portfolio

Static HTML/CSS/JavaScript portfolio on GitHub Pages. No backend, database or runtime package installation is required.

## Run and test locally

Run `python3 -m http.server 8888 --bind 127.0.0.1`, then open http://127.0.0.1:8888/ and http://127.0.0.1:8888/tests.html (seven responsive viewport/interaction checks, including mocked analytics checks). Run `node tests/analytics.test.js` for standalone analytics logic tests.

## Configure and deploy Umami

1. Create a website in your private Umami account for `vineethg519.github.io`. Copy the website UUID and script URL from the tracking code. Do not enable a public Share URL or share dashboards with unauthorized users.
2. Generate public static configuration from environment variables:

```sh
PORTFOLIO_ENV=production \
UMAMI_WEBSITE_ID=YOUR_WEBSITE_UUID \
UMAMI_SCRIPT_URL=https://cloud.umami.is/script.js \
UMAMI_DOMAINS=vineethg519.github.io \
python3 scripts/configure-analytics.py
```

Use the actual UUID and URL from Umami. For a custom domain, list its production hostnames separated by commas. The UUID and script URL are public tracker settings, not API keys; never include credentials. Static GitHub Pages cannot access runtime environment variables, so commit the generated analytics-config.js and publish using the existing Pages process. No Pages settings changes are required. In a CI-based deploy, run the generator in the build step instead.

3. Analytics are disabled by default. To disable again, run `python3 scripts/configure-analytics.py` without production variables and redeploy. Localhost, non-HTTPS, other hostnames, non-portfolio paths, iframes, DNT and GPC are excluded. The async tracker loads once; Umami owns pageviews and History API navigation. Section anchors are not distinct pages. If real SPA routes are introduced later, update the path allowlist.

## Events

| Event | Meaning | Metadata |
| --- | --- | --- |
| project_view | Card at least 25% visible, once per page load | project |
| github_click | GitHub profile/repository click | project when applicable |
| linkedin_click | LinkedIn link click | project when applicable |
| project_link_click | Other HTTPS project link (e.g. article) | project |
| contact_click | Contact navigation or email link | method for email |
| contact_submit | Valid native form submission attempt, not confirmed delivery | none |
| resume_download | Same-origin resume/CV PDF or marked link click | project when applicable |
| live_demo_click | Marked demo link click | project when applicable |

There are currently no resume or live demo links; no new UI was added. When adding them, use data-analytics="resume_download" or data-analytics="live_demo_click" on the link. The tracker reads project headings, not visitor input. It does not send form names, emails, messages, identity IDs, replay or error/performance telemetry. Referral data is restricted to origins; query/hash data are excluded (so UTM attribution is not collected). Umami processes network/browser data for approximate visitor counts and geolocation; review its privacy policy and applicable notice/consent requirements. Ad blockers, privacy settings, network failures and interactions before tracker load can cause undercounting.

## Verify after publishing

- Open the deployed HTTPS portfolio with tracking permitted. In DevTools Network, confirm one tracker load and a pageview request to Umami.
- Scroll to a project, click GitHub or LinkedIn and Contact. Confirm events and project properties in Umami Realtime/Events. Do not submit the production contact form solely to test analytics.
- Navigate between anchors and confirm they do not inflate pageviews. Verify query/hash and form values are absent from analytics payloads.
- Open the local site/tests and confirm no Umami requests. Ensure the dashboard is accessible only to authorized users.

Daily pageviews, estimated visitors, referrers, devices and geographic breakdowns are provided in Umami's private dashboard.
