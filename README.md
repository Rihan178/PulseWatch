# PulseWatch — API Health Monitor

A MERN full-stack API monitoring starter with a responsive analytics dashboard, authenticated monitor management, scheduled checks, response-time visualization, and check history.

## Stack
- React 18 + Vite
- Recharts (response-time chart)
- Node.js + Express REST API
- MongoDB + Mongoose
- JWT authentication + bcrypt password hashing
- node-cron scheduler

## Features
- Register and login with JWT
- Add HTTP/HTTPS endpoint monitors
- Initial check on monitor creation
- Manual “Check now” operation
- Scheduler honors each monitor's configured interval (1, 5, 10, 30, or 60 minutes)
- UP/DOWN status and response time
- Uptime percentage based on recent recorded checks
- Response-time chart based on recorded check history
- Monitor search, history expansion, and deletion
- Responsive analytics cards, uptime ring, activity list, and monitor table

## Requirements
- Node.js 18 or newer
- MongoDB local service or MongoDB Atlas connection string

## Setup (Windows / VS Code)
1. Extract the ZIP.
2. Open the extracted `api-health-monitor-mern` folder in VS Code.
3. Copy `server/.env.example` to `server/.env`.
4. Set `MONGO_URI` and a long random `JWT_SECRET` in `server/.env`.
5. In the root terminal run:

   ```bash
   npm run install:all
   npm run dev
   ```

6. Open `http://localhost:5173`.

## Environment (`server/.env`)
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pulsewatch
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
```

## Notes
- A monitor must target a publicly reachable HTTP/HTTPS endpoint; private/local endpoints are rejected by the URL validation guard.
- The dashboard charts are driven by real recorded check history. An empty chart is expected until monitors have run checks.
- For public deployment, add stronger DNS/IP validation and outbound-network controls to mitigate SSRF, configure HTTPS, use a strong secret, and review CORS/rate limits.
- This is a portfolio/learning project, not a high-availability monitoring service. A single running server process owns the scheduler.
