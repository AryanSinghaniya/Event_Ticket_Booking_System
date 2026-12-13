import { z } from 'zod';

export const bookEventSchema = z.object({
  tickets: z
    .number('tickets must be a positive integer')
    .int('tickets must be an integer')
    .min(1, 'tickets must be at least 1'),
});

export type BookEventInput = z.infer<typeof bookEventSchema>;
