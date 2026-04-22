import { neon } from '@neondatabase/serverless';
import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { loginSchema, validateSchema } from '@/lib/schemas';
import { createSuccessResponse, createErrorResponse } from '@/lib/api-handler';
import { AuthenticationError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { rateLimiter } from '@/lib/rate-limiter';

// Simple password hashing (in production, use bcrypt)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + process.env.PASSWORD_SALT || 'default-salt');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function POST(request: NextRequest) {
  const ipAddress = request.headers.get('x-forwarded-for') || 'unknown';
  
  try {
    // Rate limiting
    rateLimiter.checkLimit(ipAddress, '/api/auth/login', 5, 15 * 60 * 1000);

    const body = await request.json();
    const { email, password } = validateSchema(loginSchema, body);

    const sql = neon(process.env.DATABASE_URL!);

    // Find user
    const users = await sql`
      SELECT id, email, username, password_hash, full_name, role, status, avatar_url
      FROM users
      WHERE email = ${email}
    `;

    if (users.length === 0) {
      logger.warn('Login attempt with non-existent email', { email, ip: ipAddress });
      throw new AuthenticationError('Invalid email or password');
    }

    const user = users[0];

    if (user.status !== 'active') {
      logger.warn('Login attempt with inactive account', { userId: user.id, ip: ipAddress });
      throw new AuthenticationError('Account is not active');
    }

    // Verify password
    const passwordHash = await hashPassword(password);
    if (passwordHash !== user.password_hash) {
      logger.warn('Login attempt with invalid password', { userId: user.id, ip: ipAddress });
      throw new AuthenticationError('Invalid email or password');
    }

    // Generate session token
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Create session
    await sql`
      INSERT INTO sessions (user_id, token, expires_at, ip_address, user_agent)
      VALUES (${user.id}, ${token}, ${expiresAt.toISOString()}, ${ipAddress}, ${request.headers.get('user-agent') || 'unknown'})
    `;

    // Update last login
    await sql`UPDATE users SET last_login_at = NOW() WHERE id = ${user.id}`;

    // Get user settings
    const settings = await sql`
      SELECT theme, language, editor_settings, notification_settings
      FROM user_settings WHERE user_id = ${user.id}
    `;

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: expiresAt,
      path: '/',
    });

    logger.info('User login successful', { userId: user.id, email });

    return createSuccessResponse({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        fullName: user.full_name,
        role: user.role,
        avatarUrl: user.avatar_url,
        settings: settings[0] || null,
      }
    });

  } catch (error) {
    logger.error('Login error', error, { ip: ipAddress });
    
    if (error instanceof AuthenticationError) {
      return createErrorResponse(error);
    }
    
    return createErrorResponse('Internal server error', 500);
  }
}
