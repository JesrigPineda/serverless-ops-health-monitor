import { onDocumentCreated } from "firebase-functions/v2/firestore";
import { logWarning } from "../services/logService.js";

export const onIncidentCreated = onDocumentCreated(
  {
    document: "incidents/{incidentId}",
    region: process.env.FUNCTION_REGION ?? "us-central1"
  },
  async (event) => {
    const incident = event.data?.data();
    if (!incident) {
      return;
    }

    logWarning({
      message: "Incident created",
      correlationId: typeof incident.correlationId === "string" ? incident.correlationId : "missing-correlation-id",
      incidentId: event.params.incidentId,
      targetId: incident.targetId,
      severity: incident.severity,
      reason: incident.reason,
      statusCode: incident.statusCode
    });
  }
);
