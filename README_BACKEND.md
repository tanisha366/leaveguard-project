Backend scaffold (minimal Express server)

How to run

1. Change to the `server/` folder:

```bash
cd server
```

2. Install dependencies and start the server:

```bash
npm install
npm run start
```

3. Default server URL:

http://localhost:4000

Endpoints
- `GET /leave-requests` — list requests
- `POST /leave-requests` — create request (body: student, subject, reason, status, testScore)
- `POST /leave-requests/:id/test-result` — submit test result (body: testScore, status)
- `PUT /leave-requests/:id` — update request

Notes
- This server uses in-memory storage; data resets when restarted. For production, replace with persistent DB.
