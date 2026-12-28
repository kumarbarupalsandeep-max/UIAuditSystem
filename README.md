# AI-Powered Website UI Audit System

React + Express + Playwright website UI audit platform. It scans public websites you own or are authorized to test, captures desktop/tablet/mobile screenshots, checks responsive and accessibility issues, optionally reviews screenshots with an AI vision model, and exports reports.

## Requirements
- Node.js 20+
- npm
- Chromium (Playwright)
- MongoDB is optional; without it, audit history is kept in server memory.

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

## Optional integrations
Edit `backend/.env`:
- `MONGODB_URI=mongodb://127.0.0.1:27017/uiauditsystem` enables persistent audit history.
- `OPENAI_API_KEY=...` enables screenshot-based AI visual review.
- `OPENAI_MODEL=gpt-4o-mini` selects the vision-capable model.
- `OPENAI_BASE_URL=...` supports a compatible chat-completions endpoint.

Never commit real API keys or database credentials.

## Implemented
- Responsive React dashboard connected to the API
- Playwright Chromium scanner with same-origin page discovery (up to 8 pages)
- Desktop (1440), tablet (820), mobile (390) screenshots
- URL/DNS/IP checks and per-request browser destination validation
- Heuristic checks: horizontal overflow, missing image alt, unnamed buttons/inputs, small touch targets
- axe-core WCAG accessibility checks
- Browser console errors and failed network request findings
- Screenshot evidence with red audit border
- PDF, HTML and JSON report downloads
- Optional MongoDB persistence and optional AI screenshot review
- Audit status polling and severity filters

## API
- `GET /api/health`
- `POST /api/audits` with JSON `{"url":"https://example.com"}`
- `GET /api/audits`
- `GET /api/audits/:id`
- `GET /api/audits/:id/report.pdf`
- `GET /api/audits/:id/report.html`
- `GET /api/audits/:id/report.json`

## Tests
Run backend unit tests:
```bash
cd backend
npm test
```
Install Chromium before running a live audit.

## Current limits / production checklist
- Scanner is capped at 8 same-origin pages and 2 concurrent jobs.
- AI review is skipped unless an API key and compatible vision model are configured.
- Without MongoDB, history is lost when the API process restarts.
- Red annotation currently marks screenshot evidence as a whole; element-specific issue rectangles are a future enhancement.
- This is a development foundation, not a hardened public SaaS. Before public deployment add authentication, rate limiting, a durable job queue, storage lifecycle controls, isolated browser workers, strict outbound network firewall rules, and monitoring.
- DNS is checked before navigation and browser requests, but production deployments should additionally enforce network-level egress restrictions to mitigate DNS rebinding and infrastructure-specific routing risks.

## Responsible use
Only scan websites you own or have permission to test. Do not use this service to probe private networks or systems without authorization.
