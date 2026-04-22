import { neon } from '@neondatabase/serverless';
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Helper to get current user from session
async function getCurrentUser(sql: ReturnType<typeof neon>) {
  const cookieStore = await cookies();
  const token = cookieStore.get('session_token')?.value;
  
  if (!token) return null;

  const sessions = await sql`
    SELECT s.user_id FROM sessions s
    WHERE s.token = ${token} AND s.expires_at > NOW()
  `;

  if (sessions.length === 0) return null;

  const users = await sql`
    SELECT id, email, username, role FROM users
    WHERE id = ${sessions[0].user_id} AND status = 'active'
  `;

  return users[0] || null;
}

// GET - List tasks for a project
export async function GET(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');
    const assigneeId = searchParams.get('assigneeId');

    if (!projectId) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }

    let query = sql`
      SELECT t.id, t.title, t.description, t.status, t.priority, t.due_date,
             t.estimated_hours, t.actual_hours, t.order_index, t.created_at, t.updated_at,
             a.id as assignee_id, a.username as assignee_username, a.avatar_url as assignee_avatar,
             r.id as reporter_id, r.username as reporter_username,
             COALESCE(
               json_agg(
                 json_build_object('id', l.id, 'name', l.name, 'color', l.color)
               ) FILTER (WHERE l.id IS NOT NULL), '[]'
             ) as labels
      FROM tasks t
      LEFT JOIN users a ON a.id = t.assignee_id
      LEFT JOIN users r ON r.id = t.reporter_id
      LEFT JOIN task_labels tl ON tl.task_id = t.id
      LEFT JOIN labels l ON l.id = tl.label_id
      WHERE t.project_id = ${projectId}
    `;

    // Note: In production, add proper filtering
    const tasks = await sql`
      SELECT t.id, t.title, t.description, t.status, t.priority, t.due_date,
             t.estimated_hours, t.actual_hours, t.order_index, t.created_at, t.updated_at,
             a.id as assignee_id, a.username as assignee_username, a.avatar_url as assignee_avatar,
             r.id as reporter_id, r.username as reporter_username
      FROM tasks t
      LEFT JOIN users a ON a.id = t.assignee_id
      LEFT JOIN users r ON r.id = t.reporter_id
      WHERE t.project_id = ${projectId}
      ORDER BY t.order_index ASC, t.created_at DESC
    `;

    return NextResponse.json({ tasks });

  } catch (error) {
    console.error('Get tasks error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new task
export async function POST(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { projectId, title, description, status, priority, assigneeId, dueDate, labels } = await request.json();

    if (!projectId || !title) {
      return NextResponse.json(
        { error: 'Project ID and title are required' },
        { status: 400 }
      );
    }

    // Create task
    const result = await sql`
      INSERT INTO tasks (project_id, title, description, status, priority, assignee_id, reporter_id, due_date)
      VALUES (${projectId}, ${title}, ${description || null}, ${status || 'todo'}, ${priority || 'medium'}, ${assigneeId || null}, ${user.id}, ${dueDate || null})
      RETURNING id, title, description, status, priority, due_date, created_at
    `;

    const task = result[0];

    // Add labels if provided
    if (labels && labels.length > 0) {
      for (const labelId of labels) {
        await sql`
          INSERT INTO task_labels (task_id, label_id)
          VALUES (${task.id}, ${labelId})
          ON CONFLICT DO NOTHING
        `;
      }
    }

    // Log activity
    await sql`
      INSERT INTO activity_log (user_id, project_id, action, entity_type, entity_id, details)
      VALUES (${user.id}, ${projectId}, 'create', 'task', ${task.id}, ${JSON.stringify({ title })})
    `;

    return NextResponse.json({ task }, { status: 201 });

  } catch (error) {
    console.error('Create task error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update task
export async function PUT(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { taskId, title, description, status, priority, assigneeId, dueDate, estimatedHours, actualHours } = await request.json();

    if (!taskId) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      );
    }

    // Build update query dynamically
    const updates: string[] = [];
    const values: Record<string, unknown> = {};

    // Update task
    const result = await sql`
      UPDATE tasks
      SET
        title = COALESCE(${title}, title),
        description = COALESCE(${description}, description),
        status = COALESCE(${status}, status),
        priority = COALESCE(${priority}, priority),
        assignee_id = COALESCE(${assigneeId}, assignee_id),
        due_date = COALESCE(${dueDate}, due_date),
        estimated_hours = COALESCE(${estimatedHours}, estimated_hours),
        actual_hours = COALESCE(${actualHours}, actual_hours),
        updated_at = NOW(),
        completed_at = CASE WHEN ${status} = 'done' THEN NOW() ELSE completed_at END
      WHERE id = ${taskId}
      RETURNING id, title, status, priority, updated_at
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ task: result[0] });

  } catch (error) {
    console.error('Update task error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete task
export async function DELETE(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get('taskId');

    if (!taskId) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      );
    }

    await sql`DELETE FROM tasks WHERE id = ${taskId}`;

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Delete task error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
