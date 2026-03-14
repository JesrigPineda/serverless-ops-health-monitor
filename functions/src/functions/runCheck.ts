import type { Request, Response } from "express";
import { ZodError } from "zod";
import { getTargetById } from "../config/targets.js";
import { checkRequestSchema } from "../schemas/checkRequest.schema.js";
import { runTargetCheck } from "../services/checkRunner.js";
import { createIncidentFromCheck, persistCheckResult } from "../services/incidentService.js";
import { logError, logInfo, logWarning } from "../services/logService.js";
import { getCorrelationId } from "../utils/correlation.js";

export const runCheckHandler = async (request: Request, response: Response): Promise<void> => {
  const correlationId = getCorrelationId(request.header("x-correlation-id") ?? undefined);

  try {
    const body = checkRequestSchema.parse(request.body);
    const target = getTargetById(body.targetId);

    if (!target) {
      response.status(404).json({
        error: "target_not_found",
        message: `No target found for id '${body.targetId}'.`,
        correlationId
      });
      return;
    }

    const result = await runTargetCheck(target, "manual", correlationId);
    const checkId = await persistCheckResult(result);
    const incidentId = await createIncidentFromCheck(result, checkId);

    if (result.ok) {
      logInfo({
        message: "Manual check completed",
        correlationId,
        targetId: result.targetId,
        latencyMs: result.latencyMs,
        statusCode: result.statusCode
      });
    } else {
      logWarning({
        message: "Manual check failed",
        correlationId,
        targetId: result.targetId,
        failureReason: result.failureReason,
        incidentId
      });
    }

    response.status(result.ok ? 200 : 502).json({
      checkId,
      incidentId,
      result
    });
  } catch (error) {
    if (error instanceof ZodError) {
      response.status(400).json({
        error: "validation_error",
        message: "Invalid request body.",
        issues: error.flatten(),
        correlationId
      });
      return;
    }

    logError({
      message: "Unexpected manual check failure",
      correlationId,
      error: error instanceof Error ? error.message : "unknown"
    });

    response.status(500).json({
      error: "internal_error",
      message: "Unexpected error while executing check.",
      correlationId
    });
  }
};
