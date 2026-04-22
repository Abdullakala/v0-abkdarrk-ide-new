import { neon } from '@neondatabase/serverless';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session_token')?.value;

    if (token) {
      const sql = neon(process.env.DATABASE_URL!);
      
      // Delete session from database
      await sql`
        DELETE FROM sessions WHERE token = ${token}
      `;
    }

    // Clear cookie
    cookieStore.delete('session_token');

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
