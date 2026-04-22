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

// Helper to check project access
async function checkProjectAccess(sql: ReturnType<typeof neon>, userId: string, projectId: string) {
  const access = await sql`
    SELECT p.id FROM projects p
    LEFT JOIN project_members pm ON pm.project_id = p.id
    WHERE p.id = ${projectId}
      AND (p.created_by = ${userId} OR pm.user_id = ${userId})
  `;
  return access.length > 0;
}

// GET - List files for a project
export async function GET(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const parentId = searchParams.get('parentId');

    if (!projectId) {
      return NextResponse.json(
        { error: 'Project ID is required' },
        { status: 400 }
      );
    }

    // Check project access
    const hasAccess = await checkProjectAccess(sql, user.id, projectId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      );
    }

    // Get files
    const files = parentId
      ? await sql`
          SELECT id, name, type, language, mime_type, size_bytes, path, version, created_at, updated_at
          FROM files
          WHERE project_id = ${projectId} AND parent_id = ${parentId}
          ORDER BY type DESC, name ASC
        `
      : await sql`
          SELECT id, name, type, language, mime_type, size_bytes, path, version, created_at, updated_at
          FROM files
          WHERE project_id = ${projectId} AND parent_id IS NULL
          ORDER BY type DESC, name ASC
        `;

    return NextResponse.json({ files });

  } catch (error) {
    console.error('Get files error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new file or folder
export async function POST(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { projectId, parentId, name, type, content, language } = await request.json();

    if (!projectId || !name || !type) {
      return NextResponse.json(
        { error: 'Project ID, name, and type are required' },
        { status: 400 }
      );
    }

    // Check project access
    const hasAccess = await checkProjectAccess(sql, user.id, projectId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: 'Project not found or access denied' },
        { status: 404 }
      );
    }

    // Build path
    let path = '/' + name;
    if (parentId) {
      const parent = await sql`SELECT path FROM files WHERE id = ${parentId}`;
      if (parent.length > 0) {
        path = parent[0].path + '/' + name;
      }
    }

    // Detect language from extension
    const detectedLanguage = language || detectLanguage(name);

    // Create file/folder
    const result = await sql`
      INSERT INTO files (project_id, parent_id, name, type, content, language, path, created_by)
      VALUES (${projectId}, ${parentId || null}, ${name}, ${type}, ${type === 'file' ? content || '' : null}, ${detectedLanguage}, ${path}, ${user.id})
      RETURNING id, name, type, language, path, version, created_at
    `;

    return NextResponse.json({ file: result[0] }, { status: 201 });

  } catch (error) {
    console.error('Create file error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update file content
export async function PUT(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { fileId, content, name } = await request.json();

    if (!fileId) {
      return NextResponse.json(
        { error: 'File ID is required' },
        { status: 400 }
      );
    }

    // Get file and check access
    const files = await sql`
      SELECT f.id, f.project_id, f.content, f.version
      FROM files f
      JOIN projects p ON p.id = f.project_id
      LEFT JOIN project_members pm ON pm.project_id = p.id
      WHERE f.id = ${fileId}
        AND (p.created_by = ${user.id} OR pm.user_id = ${user.id})
    `;

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'File not found or access denied' },
        { status: 404 }
      );
    }

    const file = files[0];

    // Save version before update
    if (content !== undefined && file.content !== content) {
      await sql`
        INSERT INTO file_versions (file_id, version, content, created_by)
        VALUES (${file.id}, ${file.version}, ${file.content}, ${user.id})
      `;
    }

    // Update file
    const updateFields: Record<string, string | number> = { updated_at: 'NOW()' };
    
    if (content !== undefined) {
      const result = await sql`
        UPDATE files
        SET content = ${content}, version = version + 1, updated_at = NOW()
        WHERE id = ${fileId}
        RETURNING id, name, version, updated_at
      `;
      return NextResponse.json({ file: result[0] });
    }

    if (name !== undefined) {
      const result = await sql`
        UPDATE files
        SET name = ${name}, updated_at = NOW()
        WHERE id = ${fileId}
        RETURNING id, name, version, updated_at
      `;
      return NextResponse.json({ file: result[0] });
    }

    return NextResponse.json({ error: 'No update provided' }, { status: 400 });

  } catch (error) {
    console.error('Update file error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete file
export async function DELETE(request: NextRequest) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const user = await getCurrentUser(sql);

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get('fileId');

    if (!fileId) {
      return NextResponse.json(
        { error: 'File ID is required' },
        { status: 400 }
      );
    }

    // Check access
    const files = await sql`
      SELECT f.id FROM files f
      JOIN projects p ON p.id = f.project_id
      LEFT JOIN project_members pm ON pm.project_id = p.id
      WHERE f.id = ${fileId}
        AND (p.created_by = ${user.id} OR pm.user_id = ${user.id})
    `;

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'File not found or access denied' },
        { status: 404 }
      );
    }

    // Delete file (cascade will delete children and versions)
    await sql`DELETE FROM files WHERE id = ${fileId}`;

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Delete file error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function detectLanguage(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase() || '';
  const languageMap: Record<string, string> = {
    'ts': 'typescript',
    'tsx': 'typescript',
    'js': 'javascript',
    'jsx': 'javascript',
    'json': 'json',
    'css': 'css',
    'scss': 'scss',
    'html': 'html',
    'md': 'markdown',
    'py': 'python',
    'go': 'go',
    'rs': 'rust',
    'sql': 'sql',
    'yaml': 'yaml',
    'yml': 'yaml',
  };
  return languageMap[ext] || 'plaintext';
}
