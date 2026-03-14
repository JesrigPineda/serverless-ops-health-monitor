export const nowIso = (): string => new Date().toISOString();

export const elapsedMs = (startTime: number): number => Date.now() - startTime;
