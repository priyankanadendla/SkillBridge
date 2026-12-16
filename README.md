# SkillBridge — Student Placement & Internship Platform

A full-stack starter project with a responsive frontend, Express REST API, and persistent SQLite database.

## Features
- Student registration and login (hashed passwords, JWT authentication)
- Student profile and skills editing
- Browse, search, and filter jobs and internships
- Save opportunities to a personal shortlist and remove them when plans change
- Apply to opportunities and prevent duplicate applications
- Track application statuses
- Admin dashboard to publish/delete opportunities and update application statuses
- SQLite database auto-created and seeded on first run
- Health endpoint: `GET /api/health`

## Requirements
- Node.js 18 or newer
- npm
- VS Code (recommended)

## Run in VS Code (Windows)
1. Extract the ZIP file.
2. Open the extracted `SkillBridge` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:
   ```powershell
   npm install
   ```
5. Copy `.env.example` to `.env` and set a unique `JWT_SECRET` (at least 32 random characters). For deployments, set `CORS_ORIGINS` to a comma-separated list of trusted frontend origins.
6. Start the app:
   ```powershell
   npm start
   ```
7. Open `http://localhost:4100` in your browser.

The SQLite database is created automatically at `data/skillbridge.sqlite` on first start. Keep the `data` folder if you want to preserve your local data.

## API security and tests
- Adds baseline browser security headers and disables Express version disclosure.
- Limits login and registration attempts to 10 per IP per 15-minute window.
- Restricts cross-origin browser access to the configured `CORS_ORIGINS` allowlist.
- Requires an explicit `JWT_SECRET` when `NODE_ENV=production`; the development fallback is for local use only.
- Limits JSON request bodies to 100 KB and returns a JSON 404 for unknown `/api` routes.
- Run the automated middleware tests with `npm test` (uses Node.js built-in test runner).

## Demo admin account
- Email: `admin@skillbridge.local`
- Password: `Admin@123`

Log in with the admin account to open the Admin tab. For normal usage, register a student account.

## API overview
| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| GET | `/api/health` | Server/database health | Public |
| POST | `/api/auth/register` | Register student | Public |
| POST | `/api/auth/login` | Login | Public |
| GET | `/api/opportunities` | List/search opportunities | Public |
| GET | `/api/opportunities/:id` | Opportunity details | Public |
| GET | `/api/saved-opportunities` | List the signed-in student's saved opportunities | Student |
| POST | `/api/saved-opportunities/:opportunityId` | Save an opportunity | Student |
| DELETE | `/api/saved-opportunities/:opportunityId` | Remove a saved opportunity | Student |
| POST | `/api/opportunities` | Create opportunity | Admin |
| PUT | `/api/opportunities/:id` | Update opportunity | Admin |
| DELETE | `/api/opportunities/:id` | Delete opportunity | Admin |
| POST | `/api/applications` | Apply | Student |
| GET | `/api/applications/mine` | Student's applications | Login |
| GET | `/api/profile` | Read profile | Login |
| PUT | `/api/profile` | Update profile | Login |
| GET | `/api/admin/applications` | List all applications | Admin |
| PATCH | `/api/admin/applications/:id` | Update status | Admin |

## Project structure
```text
SkillBridge/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── src/
│   ├── db.js
│   └── server.js
├── data/                 # SQLite DB auto-created here
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Quick test checklist
- [ ] Home page shows seeded opportunities
- [ ] Register a student account
- [ ] Log out and log back in
- [ ] Save an opportunity and confirm it appears in Saved
- [ ] Remove an opportunity from the Saved list
- [ ] Apply to an opportunity
- [ ] Open My applications and confirm the record appears
- [ ] Edit profile skills
- [ ] Log in as admin and change an application status
- [ ] Add an opportunity as admin and confirm it appears on Explore

## Notes
- This is a learning/portfolio starter, not a production deployment. Change the demo admin password and JWT secret before deploying.
- SQLite is a local file database; no separate database server is needed.
- `better-sqlite3` uses a native module. On supported Node.js versions, npm normally downloads a prebuilt binary. If installation reports a native build error, use the current Node.js LTS release and retry `npm install`.


## Student Career Center
The authenticated career center provides weighted readiness scoring, explainable skill-based opportunity matching, a role-gap learning roadmap, resume checklist feedback, personal career goals and interview practice history. Student records are scoped to the authenticated account.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | \`/api/student/career-center\` | Readiness, matches, goals and learning progress |
| GET / POST | \`/api/student/career-goals\` | List or create career goals |
| PATCH / DELETE | \`/api/student/career-goals/:id\` | Update or delete an owned goal |
| GET / POST | \`/api/student/learning-tasks\` | List or create learning tasks |
| PATCH | \`/api/student/learning-tasks/:id\` | Update learning task progress |
| GET / POST | \`/api/student/interview-practice\` | List or record interview practice |

Matching is a transparent heuristic, not a hiring prediction. Resume feedback is a checklist and does not guarantee ATS performance.


## Portfolio and resume APIs
| Method | Endpoint | Purpose |
|---|---|---|
| GET / POST | \`/api/student/portfolio\` and \`/api/student/portfolio/projects\` | List or create portfolio projects |
| PUT / DELETE | \`/api/student/portfolio/projects/:id\` | Update or delete an owned project |
| GET / PUT | \`/api/student/resume-profile\` | Read or update the private resume profile |
| GET | \`/api/admin/analytics/funnel\` | Read aggregate application funnel metrics |

Project URLs are validated as external HTTPS links. Portfolio and resume data are private to the authenticated student.


## Progress and placement analytics
- \`GET /api/student/progress-report\` returns a private readiness, application, goal, learning and interview-practice summary for the signed-in student.
- \`GET /api/admin/analytics/monthly-trend\` returns monthly application volume and selection trends for administrators.


## Career intelligence endpoints
- \`POST /api/student/career-roadmap\` builds a dependency-aware learning schedule.
- \`POST /api/student/interview-scorecard\` calculates a weighted interview rubric result.
- \`GET /api/student/portfolio/health\` evaluates portfolio project completeness.
The career-center aggregate also returns role-specific skill gaps, portfolio health and resume keyword coverage.


## Placement planning and assessment APIs
- \`POST /api/student/placement-scorecard\` evaluates a weighted placement-readiness rubric.
- \`POST /api/admin/drive-capacity-plan\` allocates ranked candidates to available seats.
- \`POST /api/admin/mentor-allocation\` distributes students across mentors while respecting capacity.
The career center includes a progression stage and evidence gaps alongside its readiness score.


## Additional placement decision support
- \`POST /api/student/offer-decision\` evaluates offer details against student preferences.
- \`GET /api/admin/analytics/company-performance\` summarizes company application outcomes.
- \`GET /api/admin/analytics/cohort-summary\` summarizes student cohort readiness indicators.
The career center also returns prioritized recommendations and a sanitized resume summary.
