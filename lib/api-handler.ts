import { NextRequest, NextResponse } from 'next/server'
import { AppError } from './errors'
import { logger } from './logger'

export async function withErrorHandling(
  handler: (req: NextRequest) => Promise<NextResponse>,
  context?: { userId?: string; endpoint?: string }
) {
  return async (req: NextRequest) => {
    try {
      logger.debug('API request', {
        method: req.method,
        url: req.url,
        ...context,
      })

      const response = await handler(req)
      return response
    } catch (error) {
      logger.error('API error', error, context)

      if (error instanceof AppError) {
        return NextResponse.json(
          { error: error.message },
          { status: error.statusCode }
        )
      }

      // Generic error response
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  }
}

export function createSuccessResponse<T>(
  data: T,
  statusCode = 200
): NextResponse {
  return NextResponse.json(
    { success: true, data },
    { status: statusCode }
  )
}

export function createErrorResponse(
  error: string | AppError,
  statusCode = 400
): NextResponse {
  const message = error instanceof AppError ? error.message : error
  const status = error instanceof AppError ? error.statusCode : statusCode

  return NextResponse.json(
    { success: false, error: message },
    { status }
  )
}
