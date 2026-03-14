import { randomUUID } from "node:crypto";

export const getCorrelationId = (value?: string): string => value?.trim() || randomUUID();
