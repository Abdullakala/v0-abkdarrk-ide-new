import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret')

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // المسارات التي لا تحتاج للمصادقة
  const publicPaths = ['/api/auth/login', '/api/auth/register', '/', '/login']
  
  if (publicPaths.some(path => pathname.startsWith(path))) {
    return NextResponse.next()
  }

  // التحقق من توفر token
  const token = request.cookies.get('auth_token')?.value

  if (!token) {
    return NextResponse.json(
      { error: 'Unauthorized - No token provided' },
      { status: 401 }
    )
  }

  try {
    // التحقق من صحة token
    await jwtVerify(token, secret)
    return NextResponse.next()
  } catch (error) {
    return NextResponse.json(
      { error: 'Unauthorized - Invalid token' },
      { status: 401 }
    )
  }
}

export const config = {
  matcher: [
    '/api/:path*',
    '/editor/:path*',
  ]
}
