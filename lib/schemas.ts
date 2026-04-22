import { z } from 'zod'
import { ValidationError } from './errors'

// User Schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3).max(100),
  password: z.string().min(8).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
    'Password must contain uppercase, lowercase, number and special character'
  ),
  fullName: z.string().min(2).max(255).optional(),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

// Project Schemas
export const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  framework: z.string().optional(),
  language: z.string().optional(),
})

export const updateProjectSchema = createProjectSchema.partial()

// File Schemas
export const createFileSchema = z.object({
  projectId: z.string().uuid(),
  name: z.string().min(1).max(255),
  type: z.enum(['file', 'folder']),
  parentId: z.string().uuid().optional(),
  content: z.string().optional(),
  language: z.string().optional(),
})

export const updateFileSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  content: z.string().optional(),
})

// Task Schemas
export const createTaskSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().min(1).max(500),
  description: z.string().optional(),
  status: z.enum(['todo', 'in-progress', 'review', 'done', 'blocked']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  dueDate: z.string().datetime().optional(),
})

export const updateTaskSchema = createTaskSchema.partial()

export function validateSchema<T>(schema: z.ZodSchema, data: unknown): T {
  try {
    return schema.parse(data) as T
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
      throw new ValidationError(messages)
    }
    throw error
  }
}
