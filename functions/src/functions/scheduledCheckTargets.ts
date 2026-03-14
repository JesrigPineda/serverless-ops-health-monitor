import { onSchedule } from "firebase-functions/v2/scheduler";
import { getConfiguredTargets } from "../config/targets.js";
import { runTargetCheck } from "../services/checkRunner.js";
import { createIncidentFromCheck, persistCheckResult } from "../services/incidentService.js";
import { logError, logInfo, logWarning } from "../services/logService.js";
import { getCorrelationId } from "../utils/correlation.js";

export const scheduledCheckTargets = onSchedule(
  {
    schedule: process.env.CHECK_SCHEDULE ?? "every 30 minutes",
    timeZone: process.env.SCHEDULER_TIMEZONE ?? "UTC",
    region: process.env.FUNCTION_REGION ?? "us-central1",
    timeoutSeconds: 300
  },
  async () => {
    const correlationId = getCorrelationId();
    const targets = getConfiguredTargets();

    logInfo({
      message: "Scheduled check started",
      correlationId,
      targetCount: targets.length
    });

    for (const target of targets) {
      try {
        const result = await runTargetCheck(target, "scheduled", correlationId);
        const checkId = await persistCheckResult(result);
        const incidentId = await createIncidentFromCheck(result, checkId);

        if (result.ok) {
          logInfo({
            message: "Scheduled check passed",
            correlationId,
            targetId: result.targetId,
            statusCode: result.statusCode,
            latencyMs: result.latencyMs
          });
          continue;
        }

        logWarning({
          message: "Scheduled check failed",
          correlationId,
          targetId: result.targetId,
          failureReason: result.failureReason,
          incidentId
        });
      } catch (error) {
        logError({
          message: "Scheduled check execution error",
          correlationId,
          targetId: target.id,
          error: error instanceof Error ? error.message : "unknown"
        });
      }
    }

    logInfo({
      message: "Scheduled check finished",
      correlationId
    });
  }
);
