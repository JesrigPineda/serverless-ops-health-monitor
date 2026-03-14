import express from "express";
import { onRequest } from "firebase-functions/v2/https";
import { healthHandler } from "./functions/health.js";
import { onIncidentCreated } from "./functions/onIncidentCreated.js";
import { runCheckHandler } from "./functions/runCheck.js";
export { scheduledCheckTargets } from "./functions/scheduledCheckTargets.js";
export { onIncidentCreated } from "./functions/onIncidentCreated.js";

const app = express();
app.use(express.json());

app.get("/health", healthHandler);
app.post("/checks/run", runCheckHandler);

export const api = onRequest(
  {
    region: process.env.FUNCTION_REGION ?? "us-central1",
    cors: true,
    timeoutSeconds: 120
  },
  app
);
