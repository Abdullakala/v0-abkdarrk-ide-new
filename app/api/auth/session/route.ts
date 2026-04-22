import { neon } from '@neondatabase/serverless';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;

    if (!token) {
      return NextResponse.json({ user: null });
    }

    const sql = neon(process.env.DATABASE_URL!);

    // Find valid session
    const sessions = await sql`
      SELECT s.user_id, s.expires_at
      FROM sessions s
      WHERE s.token = ${token}
        AND s.expires_at > NOW()
    `;

    if (sessions.length === 0) {
      // Clear invalid cookie
      cookieStore.delete('session_token');
      return NextResponse.json({ user: null });
    }

    // Get user data
    const users = await sql`
      SELECT u.id, u.email, u.username, u.full_name, u.role, u.avatar_url,
             us.theme, us.language, us.editor_settings, us.notification_settings
      FROM users u
      LEFT JOIN user_settings us ON us.user_id = u.id
      WHERE u.id = ${sessions[0].user_id}
        AND u.status = 'active'
    `;

    if (users.length === 0) {
      cookieStore.delete('session_token');
      return NextResponse.json({ user: null });
    }

    const user = users[0];

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        fullName: user.full_name,
        role: user.role,
        avatarUrl: user.avatar_url,
        settings: {
          theme: user.theme,
          language: user.language,
          editorSettings: user.editor_settings,
          notificationSettings: user.notification_settings,
        }
      }
    });

  } catch (error) {
    console.error('Session error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
