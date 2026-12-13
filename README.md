# Talent Tracker

A MERN-stack recruitment pipeline tracker. Recruiters log in, create job openings, add candidates and move them through hiring stages (Applied → Screening → Interview → Offer / Rejected).

**Problem it solves:** recruiters often track candidates in scattered spreadsheets. Talent Tracker keeps jobs, candidates and their current stage in one place, with search and filters.

## Features

- Login and registration (JWT). Registration needs a team signup code, so strangers cannot create accounts.
- Create jobs; delete a job (blocked while it still has candidates)
- Add candidates to a job, with validation and duplicate protection (same email on the same job is rejected)
- Change a candidate's stage from a dropdown; delete candidates
- Stage counters, search by name, filter by job and by stage
- Validation and error messages on both client and server

## Technologies

MongoDB, Express.js, React (Vite), Node.js, Mongoose, JSON Web Tokens, bcryptjs.

## Architecture

```
client/  React app (Vite). api.js is the single place for API calls
server/
  server.js          app setup, routes, central error handler
  middleware/auth.js verifies the Bearer token
  models/            User, Job, Candidate (Mongoose schemas)
  routes/            auth, jobs, candidates
```

The React app calls `/api/...`; Vite proxies these to the Express server on port 5000. Job and candidate routes require a valid token.

## Setup and installation

Requirements: Node.js 18+ and MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone https://github.com/mdshahbazchakand-png/Talent-Tracker.git
cd Talent-Tracker

cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
# edit .env: set MONGO_URI, a long random JWT_SECRET and your SIGNUP_CODE

cd ../client
npm install
```

## Run the application

Terminal 1:

```bash
cd server
npm run dev
```

Terminal 2:

```bash
cd client
npm run dev
```

Open http://localhost:5173, choose "Create an account" and use your `SIGNUP_CODE`.

## Screenshots
![Dashboard](screenshots/dashboard.png)

## Testing
![Database check](screenshots/database-check.png)

Tested manually with PowerShell and the browser:

- Registration with a wrong signup code is rejected; with the right code it works
- Job and candidate routes return 401 without a token
- Adding a candidate with the same email and job shows "This record already exists"
- An invalid email is blocked by the browser form with a clear message
- Deleting a job with candidates is blocked; deleting an empty job works
- Stage changes update the table and the stage counters
- Search by name and the job filter narrow the table correctly
- Clicking a stage counter filters the table to that stage; clicking it again clears the filter
- A clean clone of the repository installs and runs by following this README
- Database check: a stage change made in the browser appears in the `candidates` collection in MongoDB (checked with MongoDB Compass)

## Known limitations

- No limit on repeated login attempts
- All logged-in users share the same jobs and candidates (no roles or per-user ownership)
- A valid token keeps working for up to one day even if the user is deleted
- No job editing screen; candidate details cannot be edited after creation
- No automated test suite yet

## AI development experience (Code0)

I used the Code0 (CodeZero) VS Code extension with GitHub Copilot CLI as its coding agent, in "asks first" mode so I approved each change. I read every diff, ran the app myself and rejected one suggestion I judged unhelpful.

The first version of the backend and frontend was scaffolded with a separate AI assistant (Claude). I then ran, tested and modified it, and I use Code0 for the activities below.

### Task 1: Understanding the authentication flow
![Code0 answer](screenshots/activity1-code0-answer.png)
![Check: 401 without a token](screenshots/activity1-verify-401.png)
- **Prompt:** asked Code0 to explain how login protects the candidate routes, without changing files.
- **How it helped:** it traced the flow from login through the Bearer token check in `middleware/auth.js` and pointed out that there are no roles or ownership checks.
- **What I verified:** I called `GET /api/candidates` without a token and got "Please log in". My first attempt failed with a connection error because my server was not running; I started it and repeated the request. I also read `server.js` and `middleware/auth.js` to confirm the points Code0 listed.
- **Outcome:** I can explain the flow, and I listed the missing ownership checks under known limitations.

### Task 2: Delete job button
![Code0 answer](screenshots/activity2-code0-answer.png)
![Confirmation before delete](screenshots/activity2-confirm.png)
![Job without candidates deleted](screenshots/activity2-delete-ok.png)
![Job with candidates blocked](screenshots/activity2-delete-blocked.png)
![Code change](screenshots/activity2-diff.png)
- **Prompt:** asked Code0 to add a Delete button for jobs in `Dashboard.jsx` using the existing `DELETE /api/jobs/:id` route, with a confirmation and server errors shown.
- **How it helped:** it wrote `deleteJob` and a job list, reusing my existing `run()` helper so errors appear in the error banner.
- **What I verified:** read the `git diff`; deleted a job with no candidates (works) and one with candidates (blocked with "Job still has candidates"). I also noticed it had run a build that created `client/dist/` and added it to `.gitignore`.
- **Outcome:** feature merged.

### Task 3: Security review and fix
![Code0 security review](screenshots/activity3-code0-review.png)
![Code0 fix](screenshots/activity3-code0-fix.png)
![Code change](screenshots/activity3-diff.png)
![Timing before the fix](screenshots/activity3-timing-before.png)
![Timing after the fix](screenshots/activity3-timing-after.png)
- **Prompt:** asked Code0 to review `routes/auth.js` and `middleware/auth.js` without changing files, then to fix the top finding.
- **How it helped:** it reported a login timing difference (unknown emails skip the slow bcrypt check) and that tokens of deleted users stay valid.
- **What I verified:** I confirmed the cause in the code, then measured the real server with 10 requests per email and took the median. Before the fix: 105.6 ms for a known email against 7.7 ms for an unknown email. I denied a timing script Code0 proposed because it did not wait for the async call and did not test the real login route. After Code0's fix (compare against a dummy hash): 97.5 ms against 103.2 ms. My first re-test showed no change because the server had not restarted; after a restart the times matched. Login with the correct password still works. One timing test is not a security proof.
- **Outcome:** timing fix committed; the token-revocation finding is documented as a limitation.

<!-- Add Task 4 and Task 5 here if you do them -->
