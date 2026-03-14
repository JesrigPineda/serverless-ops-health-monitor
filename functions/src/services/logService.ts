type LogSeverity = "INFO" | "WARNING" | "ERROR";

interface LogPayload {
  message: string;
  correlationId: string;
  [key: string]: unknown;
}

const log = (severity: LogSeverity, payload: LogPayload): void => {
  console.log(JSON.stringify({ severity, ...payload }));
};

export const logInfo = (payload: LogPayload): void => log("INFO", payload);

export const logWarning = (payload: LogPayload): void => log("WARNING", payload);

export const logError = (payload: LogPayload): void => log("ERROR", payload);
