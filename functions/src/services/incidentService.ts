import { FieldValue } from "firebase-admin/firestore";
import { db } from "./firestore.js";
import type { CheckResult, IncidentRecord } from "../types/check.js";

export const persistCheckResult = async (check: CheckResult): Promise<string> => {
  const docRef = await db.collection("checks").add({
    ...check,
    createdAt: FieldValue.serverTimestamp()
  });

  return docRef.id;
};

export const createIncidentFromCheck = async (check: CheckResult, sourceCheckId: string): Promise<string | null> => {
  if (check.ok || !check.failureReason) {
    return null;
  }

  const incident: IncidentRecord = {
    targetId: check.targetId,
    targetName: check.targetName,
    severity: check.failureReason === "http_5xx" || check.failureReason === "timeout" || check.failureReason === "network" ? "high" : "medium",
    reason: check.failureReason,
    statusCode: check.statusCode,
    errorMessage: check.errorMessage,
    sourceCheckId,
    createdAt: check.checkedAt,
    correlationId: check.correlationId
  };

  const incidentRef = await db.collection("incidents").add({
    ...incident,
    createdAt: FieldValue.serverTimestamp()
  });

  return incidentRef.id;
};
