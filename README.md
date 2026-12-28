<div align="center">

<img src="trackd/public/Trackd%20Logo%20Draft.jpg" alt="Trackd logo" width="125" />

# Trackd

**A Chrome extension and full-stack dashboard that bring Canvas assignment deadlines into one organized view.**

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Chrome Extension](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-4285F4?style=flat-square&logo=googlechrome&logoColor=white)

[Features](#features) · [Architecture](#system-architecture) · [Engineering](#engineering-highlights) · [Local setup](#local-setup)

</div>

## Overview

Canvas organizes assignments by course, but students often need to plan across all their courses at once. **Trackd** brings upcoming deadlines together in a single dashboard, making it easier to see what's due next.

A **Chrome Manifest V3 extension** extracts assignment information from supported Canvas pages and sends it to a **Next.js API**, which stores it in **Supabase Postgres**. A **React dashboard** then presents deadlines in order, displays time remaining, and summarizes upcoming workload through an academic health score.

The project connects browser-extension development, API design, database operations, and frontend engineering into one end-to-end application—without requiring a Canvas API token.

## Features

- **Canvas assignment capture:** Extracts assignment names, courses, due dates, and links from supported Canvas assignment-list pages.
- **Automatic and on-demand syncing:** Syncs on page load and lets users initiate another sync from the extension popup, with status and last-sync information.
- **Unified weekly dashboard:** Displays upcoming assignments across synced courses, ordered by due date with readable countdowns.
- **Deadline-based health score:** Calculates a 0–100 summary using the urgency of unstarted assignments due in the next 72 hours.
- **Repeat-sync handling:** Checks for existing assignments by title and course to reduce duplicate entries when pages are revisited.

The dashboard also includes a **GE course explorer** built around a bundled sample course catalog.

## System architecture

```mermaid
flowchart LR
    Canvas["Canvas assignment page"] -->|DOM extraction| Script["Chrome content script"]
    Popup["Extension popup"] <-->|Chrome messaging| Script
    Script -->|Sync metadata| Storage[("chrome.storage.local")]
    Storage --> Popup
    Script -->|Assignment JSON| Ingest["Next.js ingestion API"]
    Ingest -->|Validate and store| DB[("Supabase Postgres")]
    DB -->|Query upcoming deadlines| Read["Next.js read API"]
    Read -->|JSON| Dashboard["React dashboard"]
    Catalog["Sample GE catalog"] --> Dashboard
```

**Write flow:** The extension reads the open Canvas page, extracts assignment fields, and sends a batch to the ingestion route.

**Read flow:** The dashboard requests upcoming assignments through a separate API route, which queries Supabase and returns deadline-ordered data for the UI.

## Engineering highlights

### Browser-extension integration

The [content script](trackd_extension/content.js) turns Canvas page markup into structured assignment records. It supports multiple selectors for course information, processes assignment rows individually, and communicates with the [extension popup](trackd_extension/popup.js) through Chrome's asynchronous messaging APIs.

Sync metadata is saved using `chrome.storage.local`, allowing the popup to display the latest synchronization details even after it closes.

### API and data flow

The [ingestion route](trackd/app/api/receive-assignments/route.ts) accepts and checks assignment payloads before writing to Supabase. Existing records are checked using course and title so repeat syncs do not continually append the same assignments.

The [read route](trackd/app/api/assignments/route.ts) handles upcoming-deadline filtering and sorting in its database query and maps stored fields into a frontend-friendly response. [Middleware](trackd/middleware.ts) handles cross-origin requests for the extension's ingestion route.

### Turning deadlines into useful information

The [dashboard](trackd/components/dashboard/my-week.tsx) combines assignments from multiple courses into a date-ordered list with relative time indicators. The [health-score component](trackd/components/dashboard/header.tsx) summarizes urgency by applying larger penalties to unstarted assignments with nearer deadlines, then bounds the result between 0 and 100.

## Local setup

### Requirements

- Node.js 20.9+ and npm
- Google Chrome
- A Supabase development project with a `user_assignments` table configured for the fields used by the API routes
- Access to the supported UC Davis Canvas assignment pages for extension syncing

### 1. Start the web application

```bash
git clone https://github.com/MaahirAggarwal/trackd.git
cd trackd/trackd
npm install
```

Create `.env.local` in the **Next.js application directory** (`trackd/trackd/` relative to the repository root):

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

```bash
npm run dev
```

Open **http://localhost:3000**. The extension is configured to send assignments to this local server.

### 2. Load the Chrome extension

1. Open `chrome://extensions` and enable **Developer mode**.
2. Select **Load unpacked** and choose the repository's `trackd_extension/` folder.
3. Open a supported assignment-list page on `canvas.ucdavis.edu`, then use the extension's **Sync Now** control or its page-load sync.
4. Refresh the dashboard to view the imported assignments.

**Development scope:** Trackd is a single-user local prototype, not a production account system. The repository does not include database migrations or user authentication; use a development database with non-sensitive sample data rather than exposing personal assignment records through permissive access policies. The current Canvas date parser targets the original 2026 day-first date format (for example, `3 Feb at 23:59`); other years and display formats require adaptation.

## Project structure

```text
trackd/
├── trackd/                         # Next.js application
│   ├── app/api/
│   │   ├── receive-assignments/     # Assignment ingestion
│   │   └── assignments/             # Upcoming assignment queries
│   ├── components/dashboard/        # My Week, health score, GE explorer
│   ├── data/ge-courses.json         # Sample GE course catalog
│   ├── lib/supabase.ts              # Supabase client
│   └── middleware.ts                # Ingestion-route CORS handling
└── trackd_extension/               # Chrome Manifest V3 extension
    ├── content.js                   # Canvas parsing and sync
    ├── popup.js                     # Manual sync and status
    ├── popup.html                   # Extension popup UI
    └── manifest.json                # Extension configuration
```

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, Lucide |
| Backend | Next.js Route Handlers and middleware |
| Database | Supabase Postgres (`supabase-js`) |
| Browser extension | JavaScript, Chrome Manifest V3, messaging, storage and tabs APIs |
| Tooling | npm, ESLint, Vercel Analytics |

## Future directions

- **Account-based experiences:** Authentication and per-user data isolation for multi-user use.
- **Smarter planning:** Prioritization using deadlines, estimated effort, and assignment progress.
- **Broader integrations:** Support for additional Canvas date formats, academic years, and institutions.
- **Expanded course discovery:** Live GE course information and persistent shortlists.

---

*Trackd is an educational software project built to explore full-stack application development and browser-to-web data workflows.*
