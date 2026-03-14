# Architecture

`api` exposes two HTTP routes:

- `GET /health` for service liveness.
- `POST /checks/run` for an on-demand target check.

`scheduledCheckTargets` runs on a single Cloud Scheduler job and iterates over all configured targets. Each execution:

1. Creates one correlation ID for traceability.
2. Executes the outbound check with an explicit timeout.
3. Persists the check result in `checks`.
4. Creates a document in `incidents` only when the check fails.

`onIncidentCreated` reacts to new incident documents and emits a structured log entry that can later be extended to Slack, email, PagerDuty or Pub/Sub.

## Data model

### `checks`

- `targetId`
- `targetName`
- `url`
- `method`
- `ok`
- `statusCode`
- `latencyMs`
- `failureReason`
- `errorMessage`
- `source`
- `checkedAt`
- `correlationId`
- `createdAt`

### `incidents`

- `targetId`
- `targetName`
- `severity`
- `reason`
- `statusCode`
- `errorMessage`
- `sourceCheckId`
- `createdAt`
- `correlationId`
