import { neon } from '@neondatabase/serverless';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Helper to get current user from session
async function getCurrentUser(sql: ReturnType<typeof neon>) {
  const cookieStore = await cookies();
  const token = cookieStore.get('session_token')?.value;
  
  if (!token) return null;

  const sessions = await sql`
    SELECT s.user_id
    FROM sessions s
    WHERE s.token = ${token}
      AND s.expires_at > NOW()
  `;

  if (sessions.length === 0) return null;

  const users = await sql`
    SELECT id, email, username, role
    FROM users
    WHERE id = ${sessions[0].user_id} AND status = 'active'
  `;

  return users[0] || null;
}

// GET - List projects for current user
export async function GET(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const projects = await sql`
      SELECT p.id, p.name, p.description, p.status, p.framework, p.language,
             p.repository_url, p.settings, p.created_at, p.updated_at,
             w.name as workspace_name,
             u.username as created_by_username,
             pm.role as user_role
      FROM projects p
      JOIN workspaces w ON w.id = p.workspace_id
      LEFT JOIN users u ON u.id = p.created_by
      LEFT JOIN project_members pm ON pm.project_id = p.id AND pm.user_id = ${user.id}
      WHERE p.created_by = ${user.id}
         OR pm.user_id = ${user.id}
         OR w.owner_id = ${user.id}
      ORDER BY p.updated_at DESC
    `;

    return NextResponse.json({ projects });

  } catch (error) {
    console.error('Get projects error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new project
export async function POST(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, description, framework, language, workspaceId } = await request.json();

    if (!name || !workspaceId) {
      return NextResponse.json(
        { error: 'Name and workspace are required' },
        { status: 400 }
      );
    }

    // Verify workspace access
    const workspaces = await sql`
      SELECT w.id FROM workspaces w
      LEFT JOIN workspace_members wm ON wm.workspace_id = w.id
      WHERE w.id = ${workspaceId}
        AND (w.owner_id = ${user.id} OR wm.user_id = ${user.id})
    `;

    if (workspaces.length === 0) {
      return NextResponse.json(
        { error: 'Workspace not found or access denied' },
        { status: 404 }
      );
    }

    // Create project
    const result = await sql`
      INSERT INTO projects (workspace_id, name, description, framework, language, created_by)
      VALUES (${workspaceId}, ${name}, ${description || null}, ${framework || null}, ${language || null}, ${user.id})
      RETURNING id, name, description, status, framework, language, created_at
    `;

    const project = result[0];

    // Add creator as project lead
    await sql`
      INSERT INTO project_members (project_id, user_id, role)
      VALUES (${project.id}, ${user.id}, 'lead')
    `;

    // Create default repository
    await sql`
      INSERT INTO repositories (project_id, name, default_branch, is_initialized)
      VALUES (${project.id}, ${name.toLowerCase().replace(/\s+/g, '-')}, 'main', true)
    `;

    return NextResponse.json({ project }, { status: 201 });

  } catch (error) {
    console.error('Create project error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
