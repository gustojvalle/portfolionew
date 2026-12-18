// Persistent database backed by libSQL / Turso.
//
// In production set TURSO_DATABASE_URL (libsql://...) and TURSO_AUTH_TOKEN.
// With no env vars it falls back to a local SQLite file (file:portfolio.db)
// so local development works without a Turso account.

import { createClient, type Client } from '@libsql/client';

export interface Project {
  id?: number;
  title: string;
  description: string;
  technologies: string[];
  live_url?: string;
  code_url?: string;
  featured: boolean;
  image_path?: string;
  created_at?: string;
  updated_at?: string;
}

function env(key: string): string | undefined {
  // Prefer runtime (process.env on Vercel) over build-time inlined values.
  const meta = (import.meta as { env?: Record<string, string | undefined> }).env;
  return process.env[key] ?? meta?.[key];
}

function resolveConfig(): { url: string; authToken?: string } | null {
  const url = env('TURSO_DATABASE_URL');
  const authToken = env('TURSO_AUTH_TOKEN');
  if (url) return { url, authToken };
  // No Turso configured. Fall back to a local file ONLY in local dev —
  // Vercel's serverless filesystem is read-only, so a file: DB crashes there.
  if (env('VERCEL')) return null;
  return { url: 'file:portfolio.db' };
}

let _client: Client | null = null;
let _clientResolved = false;
function getClient(): Client | null {
  if (_clientResolved) return _client;
  _clientResolved = true;
  const cfg = resolveConfig();
  _client = cfg ? createClient(cfg) : null;
  return _client;
}

function requireClient(): Client {
  const client = getClient();
  if (!client) {
    throw new Error(
      'Database not configured: set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN'
    );
  }
  return client;
}

// Run a read, returning `fallback` if the DB is unconfigured or the query
// fails — so public pages never 500 on a storage problem.
async function read<T>(fn: (client: Client) => Promise<T>, fallback: T): Promise<T> {
  const client = getClient();
  if (!client) return fallback;
  try {
    await ensureSchema();
    return await fn(client);
  } catch (err) {
    console.error('Database read failed:', err);
    return fallback;
  }
}

let _schemaReady: Promise<void> | null = null;
function ensureSchema(): Promise<void> {
  const client = getClient();
  if (!client) return Promise.resolve();
  if (!_schemaReady) {
    _schemaReady = client
      .execute(`
        CREATE TABLE IF NOT EXISTS projects (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          technologies TEXT NOT NULL,
          live_url TEXT,
          code_url TEXT,
          featured BOOLEAN DEFAULT 0,
          image_path TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `)
      .then(() => undefined)
      .catch((err) => {
        _schemaReady = null; // allow a retry on next call
        throw err;
      });
  }
  return _schemaReady;
}

function mapRow(row: Record<string, unknown>): Project {
  return {
    id: row.id == null ? undefined : Number(row.id),
    title: String(row.title),
    description: String(row.description),
    technologies: JSON.parse(String(row.technologies ?? '[]')),
    live_url: (row.live_url as string) ?? undefined,
    code_url: (row.code_url as string) ?? undefined,
    featured: Boolean(row.featured),
    image_path: (row.image_path as string) ?? undefined,
    created_at: (row.created_at as string) ?? undefined,
    updated_at: (row.updated_at as string) ?? undefined,
  };
}

export const projectDB = {
  getAll(): Promise<Project[]> {
    return read(async (client) => {
      const rs = await client.execute(
        'SELECT * FROM projects ORDER BY featured DESC, created_at DESC'
      );
      return rs.rows.map((r) => mapRow(r as unknown as Record<string, unknown>));
    }, [] as Project[]);
  },

  getById(id: number): Promise<Project | null> {
    return read(async (client) => {
      const rs = await client.execute({
        sql: 'SELECT * FROM projects WHERE id = ?',
        args: [id],
      });
      const row = rs.rows[0];
      return row ? mapRow(row as unknown as Record<string, unknown>) : null;
    }, null);
  },

  getFeatured(): Promise<Project[]> {
    return read(async (client) => {
      const rs = await client.execute(
        'SELECT * FROM projects WHERE featured = 1 ORDER BY created_at DESC'
      );
      return rs.rows.map((r) => mapRow(r as unknown as Record<string, unknown>));
    }, [] as Project[]);
  },

  async create(project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<number> {
    const client = requireClient();
    await ensureSchema();
    const rs = await client.execute({
      sql: `INSERT INTO projects (title, description, technologies, live_url, code_url, featured, image_path)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        project.title,
        project.description,
        JSON.stringify(project.technologies),
        project.live_url || null,
        project.code_url || null,
        project.featured ? 1 : 0,
        project.image_path || null,
      ],
    });
    return rs.lastInsertRowid == null ? 0 : Number(rs.lastInsertRowid);
  },

  async update(
    id: number,
    project: Omit<Project, 'id' | 'created_at' | 'updated_at'>
  ): Promise<boolean> {
    const client = requireClient();
    await ensureSchema();
    const rs = await client.execute({
      sql: `UPDATE projects
            SET title = ?, description = ?, technologies = ?, live_url = ?, code_url = ?,
                featured = ?, image_path = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`,
      args: [
        project.title,
        project.description,
        JSON.stringify(project.technologies),
        project.live_url || null,
        project.code_url || null,
        project.featured ? 1 : 0,
        project.image_path || null,
        id,
      ],
    });
    return rs.rowsAffected > 0;
  },

  async delete(id: number): Promise<boolean> {
    const client = requireClient();
    await ensureSchema();
    const rs = await client.execute({
      sql: 'DELETE FROM projects WHERE id = ?',
      args: [id],
    });
    return rs.rowsAffected > 0;
  },

  getStats(): Promise<{ total: number; featured: number }> {
    return read(async (client) => {
      const rs = await client.execute(
        'SELECT COUNT(*) AS total, SUM(CASE WHEN featured = 1 THEN 1 ELSE 0 END) AS featured FROM projects'
      );
      const row = rs.rows[0] as unknown as Record<string, unknown>;
      return {
        total: Number(row?.total ?? 0),
        featured: Number(row?.featured ?? 0),
      };
    }, { total: 0, featured: 0 });
  },
};
