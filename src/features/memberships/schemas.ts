import { z } from "zod";

export const requestAccessSchema = z.object({
  planId: z.string().uuid(),
  receiptPath: z.string().min(1).max(500),
});
