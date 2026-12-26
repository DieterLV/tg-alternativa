import { z } from "zod";

export const createSpaceSchema = z.object({
  ownerId: z.string().uuid(),
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa un slug en minúsculas"),
  description: z.string().trim().max(1000).default(""),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#1f5138"),
});
