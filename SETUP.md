# CareerLens — setup guide

This project has two parts that run separately:
- `careerlens/` (root) — the React frontend, already existed
- `careerlens/server/` — a new Express + MongoDB backend (auth, application tracker, blind spot detector, fake internship checker, job recommendations)

You need **both running at the same time** for login and the app to work.

## 1. Set up MongoDB Atlas (free, ~5 minutes)

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account.
2. Create a free "M0" cluster (any region close to you).
3. Under **Database Access**, create a database user with a username + password (save these).
4. Under **Network Access**, click "Add IP Address" → "Allow access from anywhere" (fine for a college project).
5. Click **Connect** on your cluster → **Drivers** → copy the connection string. It looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/`

## 2. Set up the backend

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and fill in:
- `MONGO_URI` — your Atlas connection string from step 1 (add `/careerlens` before the `?` if there's a query string, so it creates a database called `careerlens`)
- `JWT_SECRET` — any long random string (mash your keyboard, or use a password generator)
- `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` — optional, only needed for real job listings (sign up free at https://developer.adzuna.com/). Leave blank to use bundled sample jobs.

Run the backend:
```bash
npm run dev
```
You should see `MongoDB connected` and `CareerLens API running on http://localhost:5000`.

## 3. Set up the frontend

In a **second terminal**:
```bash
cd careerlens
npm install
cp .env.example .env
npm run dev
```
This starts the React app (usually at http://localhost:5173). The `.env` file already points it at `http://localhost:5000/api`, which matches the backend's default port.

## 4. Try it out

1. Open the frontend URL in your browser — it'll redirect you to `/signup`.
2. Fill in the signup form (this creates your account **and** saves your profile — college, branch, skills, target role — in one step).
3. You'll be logged in automatically and land on the Dashboard.
4. Try the Application Tracker — add an application, refresh the page, and it'll still be there (it's now saved in MongoDB, not just browser memory).

## What's fully connected to the real backend right now

- **Login / Signup** — real accounts, hashed passwords, JWT sessions
- **Application Tracker + Dashboard** — full CRUD against MongoDB, scoped to each logged-in user
- **Blind Spot Detector** — computes skill-gap analysis instantly in the browser (no network round-trip needed since your skills are already loaded), and saves any skills you add/remove back to your real profile in MongoDB
- **Fake Internship Checker** — the form you fill in (title, company, salary, contact, description) is sent to `POST /api/fakecheck`, which runs a keyword/regex heuristic and returns a real risk score and flags
- **Job Recommendations** — `GET /api/jobs` returns ranked listings (real Adzuna API results if you added keys, bundled sample listings otherwise), and "Apply Now" creates a real Application record

## Common issues

- **"MongoDB connection failed"** — double check your password in `MONGO_URI` has no typos, and that you allowed access from anywhere in Network Access.
- **Login/signup does nothing** — make sure the backend terminal is still running and check its logs for errors.
- **CORS error in browser console** — make sure the backend is running on port 5000 and the frontend `.env` has `VITE_API_URL=http://localhost:5000/api`.
