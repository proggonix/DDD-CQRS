import { z } from 'zod';

export const moneySchema = z.object({
  amount: z.number().int().positive(),
  reason: z.string().min(1),
  idempotencyKey: z.string().optional(),
});

export type MoneyDto = z.infer<typeof moneySchema>;
