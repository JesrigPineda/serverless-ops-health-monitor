import { z } from "zod";

export const checkRequestSchema = z.object({
  targetId: z.string().min(1)
});

export type CheckRequestInput = z.infer<typeof checkRequestSchema>;
