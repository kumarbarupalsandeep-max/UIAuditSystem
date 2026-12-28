# AI-Powered Website UI Audit System

React + Express + Playwright website UI audit platform. It scans public websites you own or are authorized to test, captures desktop/tablet/mobile screenshots, checks common responsive and accessibility issues, and exports reports.

## Requirements
- Node.js 20+
- npm
- Chromium browser (installed through Playwright)

## Run locally
Terminal 1:
```bash
cd backend
npm install
npx playwright install chromium
cp .env.example .env
npm run dev
```

Terminal 2:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. API health: http://localhost:5000/api/health

## Implemented
- Responsive React dashboard
- Express API and Playwright Chromium scanner
- Public URL/DNS/IP checks and browser-request blocking for private/reserved destinations
- Same-origin link discovery (up to 8 pages)
- Desktop (1440), tablet (820), mobile (390) screenshots
- Heuristic checks: horizontal overflow, missing image alt, unnamed buttons/inputs, small touch targets
- axe-core WCAG accessibility checks
- Browser console and failed-network-request findings
- Annotated screenshot evidence
- PDF, HTML and JSON report endpoints
- In-memory audit history for the current server session

## API
- `GET /api/health`
- `POST /api/audits` with JSON `{"url":"https://example.com"}` (returns an audit ID)
- `GET /api/audits`
- `GET /api/audits/:id` (poll until status is completed/failed)
- `GET /api/audits/:id/report.pdf`
- `GET /api/audits/:id/report.html`
- `GET /api/audits/:id/report.json`

## Important limitations
- Audit history is in memory and is cleared when the API process restarts; MongoDB persistence is not yet connected.
- AI-generated visual interpretation is not enabled. Current findings come from browser/DOM heuristics and axe-core.
- Annotated images currently mark the captured page as audit evidence; issue-specific element boxes are a future enhancement.
- Scanner page limit is 8 per audit and concurrent audit limit is 2.
- Run npm install, install Chromium, and test in your environment before production use.

## Security
Only scan websites you own or have permission to test. The backend resolves DNS and blocks private/reserved IP addresses; browser requests are validated before navigation. Use a network-isolated worker/container and strict egress firewall for production, and add rate limits, authentication, job queueing and retention policies before exposing this service publicly.
