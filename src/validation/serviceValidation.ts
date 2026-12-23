
import { z } from 'zod';

export const serviceSchema = z.object({
  name: z.string().min(1, { message: 'Service name is required' }),
  description: z.string().min(1, { message: 'Description is required' }),
  image: z.any().optional(),
  link: z.string().min(1, { message: 'Link is required' })
});

export type ServiceSchema = z.infer<typeof serviceSchema>;
