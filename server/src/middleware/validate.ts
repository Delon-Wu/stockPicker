import type { Request, Response, NextFunction } from 'express'
import { z, type ZodSchema } from 'zod'

export function validate(schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source])
    if (!result.success) {
      res.status(400).json({
        error: 'Validation error',
        details: result.error.issues,
      })
      return
    }
    req[source] = result.data
    next()
  }
}

// Common schemas
export const stockCodeSchema = z.string().regex(/^\d{6}$/, 'Stock code must be 6 digits')

export const fundCodeSchema = z.string().regex(/^\d{6}$/, 'Fund code must be 6 digits')

export const yearsQuerySchema = z.object({
  years: z
    .string()
    .optional()
    .default('5')
    .transform((v) => Math.min(10, Math.max(1, parseInt(v, 10) || 5))),
})
