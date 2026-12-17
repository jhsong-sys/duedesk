# DueDesk — Student Assignment Planner

## Project Overview
DueDesk is a lightweight, account-free web service for organizing course assignments, deadlines, and completion progress.

## Problem Statement
Students often record due dates in separate course sites and notes, making it difficult to prioritize work and track progress.

## Target Users
University students managing assignments across multiple courses.

## Main Features
- Overview dashboard with total, completed, urgent pending tasks, and percentage complete.
- Planner form: add/edit tasks with title, course, due date, and priority.
- Assignment list: complete/reopen, delete, search, filter by status, and sort by date or priority.
- Browser-local storage and validation; responsive desktop/mobile layout.
- Urgent means unfinished and due within 3 calendar days (including overdue tasks).

## Tech Stack
HTML5, CSS3, vanilla JavaScript, browser localStorage, Vercel static hosting. No runtime dependencies or backend.

## Project Structure
```text
repository/
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .gitignore
├── README.md
└── vercel.json
```

## Installation Instructions
Open this folder in VS Code. Install Python 3 if you want to use the built-in HTTP server, or install the VS Code Live Server extension. No npm install is needed.

## How to Run Locally
In the VS Code terminal (at the repository root):
```powershell
py -m http.server 8000 --directory public
```
If `py` is unavailable, use `python -m http.server 8000 --directory public` (or `python3` on macOS/Linux). Visit http://localhost:8000/ in a browser. Press Ctrl+C to stop the server. Alternatively, open `public/index.html` with Live Server.

Use the same browser and URL when checking storage persistence. Tasks do not sync across devices or origins. Clearing browser storage removes them.

## Deployment
Import this repository into Vercel. Select the **Other** framework preset, leave the build command empty, and use `public` as the output directory (also configured in `vercel.json`). Deploy, then open the actual production URL and repeat the core functional checks.

## Deployment URL
- Vercel: Pending — replace with the verified production URL.
- GitHub: Pending — replace with the actual repository URL.

## Verification status
Node.js syntax check and 31 offline Chromium assertions passed with simulated storage. Actual HTTP serving, native browser storage persistence, and deployed URL remain unverified. See the separate submission checklist for details.
