# Serverless Ops Health Monitor

Small Firebase Functions 2nd gen + Firestore project that monitors critical business endpoints, supports manual and scheduled checks, persists incidents, and leaves clear execution traceability through structured logs.

## Business problem

Operational teams often discover endpoint failures too late. A webhook, internal API or sync endpoint can fail silently for hours and block revenue or downstream processes before anyone notices. This project focuses on reducing detection time with a simple serverless architecture instead of overbuilding infrastructure.

## What this project demonstrates

- Serverless HTTP handling with Firebase Functions 2nd gen
- Scheduled execution with Cloud Scheduler via `onSchedule`
- Event-driven processing with a Firestore trigger
- Firestore persistence for checks and incidents
- Zod input validation
- Structured logs with correlation IDs
- Explicit timeout handling and basic failure classification
- Local development with Firebase Emulator Suite

## Architecture

Text flow:

1. `GET /health` returns service liveness.
2. `POST /checks/run` validates the target id and runs an on-demand check.
3. `scheduledCheckTargets` iterates across all configured targets on a fixed cadence.
4. Every execution writes a document to `checks`.
5. Failed checks create a document in `incidents`.
6. `onIncidentCreated` reacts to new incident documents and logs the follow-up event.

More detail: [docs/architecture.md](./docs/architecture.md)

## Stack

- Firebase Functions 2nd gen
- TypeScript
- Cloud Firestore
- Cloud Scheduler
- Zod
- Vitest
- Firebase Emulator Suite

## Main functions

- `api`
  - `GET /health`
  - `POST /checks/run`
- `scheduledCheckTargets`
- `onIncidentCreated`

## Data model

### Collection: `checks`

Stores every check execution with target metadata, latency, result, failure reason, correlation ID and timestamps.

### Collection: `incidents`

Stores only relevant failures, linking them back to the originating check.

## Project structure

```text
serverless-ops-health-monitor/
├─ functions/
│  ├─ src/
│  │  ├─ config/
│  │  ├─ functions/
│  │  ├─ schemas/
│  │  ├─ services/
│  │  ├─ types/
│  │  └─ utils/
│  └─ tests/
├─ docs/
├─ firebase.json
├─ .firebaserc
├─ .env.example
└─ README.md
```

## Run locally

### Prerequisites

- Node.js 20
- Firebase CLI
- A Firebase project for deployment

### Setup

1. Install root tooling if needed: `npm install -g firebase-tools`
2. Install dependencies inside `functions`: `cd functions && npm install`
3. Copy `.env.example` values into local environment variables or a local `.env` workflow
4. Update `.firebaserc` with your Firebase project id

### Start emulators

```bash
cd functions
npm run build
cd ..
firebase emulators:start --only functions,firestore
```

HTTP base URL in the emulator usually looks like:

```text
http://127.0.0.1:5001/<project-id>/us-central1/api
```

### Example requests

Health:

```bash
curl http://127.0.0.1:5001/<project-id>/us-central1/api/health
```

Manual check:

```bash
curl -X POST http://127.0.0.1:5001/<project-id>/us-central1/api/checks/run \
  -H "Content-Type: application/json" \
  -H "x-correlation-id: demo-corr-123" \
  -d "{\"targetId\":\"stripe-webhook\"}"
```

## Deploy

```bash
cd functions
npm install
npm run build
cd ..
firebase deploy --only functions,firestore
```

## Sample response

```json
{
  "checkId": "F8B6gFhQ9xYz2P1Lr3Kt",
  "incidentId": null,
  "result": {
    "targetId": "stripe-webhook",
    "targetName": "Stripe Webhook",
    "url": "https://httpstat.us/200",
    "method": "GET",
    "ok": true,
    "statusCode": 200,
    "latencyMs": 184,
    "failureReason": null,
    "errorMessage": null,
    "source": "manual",
    "checkedAt": "2026-03-14T18:22:01.343Z",
    "correlationId": "demo-corr-123"
  }
}
```

Sample logs: [docs/sample-logs.md](./docs/sample-logs.md)

## Trade-offs and scaling

- Run critical targets every 15 minutes when detection time matters.
- Run non-critical targets every 30 to 60 minutes to control cost.
- Use one scheduler job that iterates over all targets instead of one scheduler per target.
- Keep Firestore writes focused on relevant evidence instead of storing excess telemetry.
- Avoid premature features like dashboards, queues or multichannel alerting in the MVP.

The fixed scheduler cost is usually easier to justify than the business cost of discovering a broken integration too late.

## Portfolio narrative

This project shows how I use serverless cloud components to solve operational reliability problems with simple, maintainable architecture. It combines request-driven, time-driven and event-driven patterns without introducing infrastructure that the problem does not need.
