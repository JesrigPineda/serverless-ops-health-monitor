import type { Request, Response } from "express";

export const healthHandler = (_request: Request, response: Response): void => {
  response.status(200).json({
    service: "serverless-ops-health-monitor",
    status: "ok",
    timestamp: new Date().toISOString()
  });
};
