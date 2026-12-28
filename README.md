# AI-Powered Website UI Audit System

A browser-based website UI/UX audit platform. This repository starts with the project foundation: a React dashboard and an Express API health endpoint. Playwright scanning, responsive capture, AI analysis, annotations, and reporting are planned next.

## Requirements
- Node.js 20+
- npm
- MongoDB (optional for the initial scaffold)

## Setup

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173  
Backend health: http://localhost:5000/api/health

## Roadmap
1. Project foundation and dashboard
2. Playwright browser scanner and safe URL validation
3. Page discovery and interaction checks
4. Desktop/tablet/mobile screenshots
5. DOM + AI visual issue analysis
6. Annotated screenshots
7. PDF, JSON and HTML reports
8. Audit history and MongoDB persistence

## Security
Only scan websites you own or are authorized to test. The scanner must enforce URL validation, block localhost/private/link-local/reserved IP ranges, revalidate DNS and every redirect, and restrict browser requests to approved public destinations. Never expose credentials or API keys in client code or reports.
