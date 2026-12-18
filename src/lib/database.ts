import { Database } from 'bun:sqlite';
import { join } from 'node:path';

// Initialize database
const dbPath = join(process.cwd(), 'portfolio.db');
const db = new Database(dbPath);

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON');

// Project interface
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

// Create tables
const createTables = () => {
  const createProjectsTable = `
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
  `;

  const createTrigger = `
    CREATE TRIGGER IF NOT EXISTS update_projects_timestamp 
    AFTER UPDATE ON projects
    BEGIN
      UPDATE projects SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END
  `;

  db.exec(createProjectsTable);
  db.exec(createTrigger);
};

// Initialize database
createTables();

// Prepared statements
const insertProject = db.prepare(`
  INSERT INTO projects (title, description, technologies, live_url, code_url, featured, image_path)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const updateProject = db.prepare(`
  UPDATE projects 
  SET title = ?, description = ?, technologies = ?, live_url = ?, code_url = ?, featured = ?, image_path = ?
  WHERE id = ?
`);

const deleteProject = db.prepare('DELETE FROM projects WHERE id = ?');
const getProject = db.prepare('SELECT * FROM projects WHERE id = ?');
const getAllProjects = db.prepare('SELECT * FROM projects ORDER BY featured DESC, created_at DESC');
const getFeaturedProjects = db.prepare('SELECT * FROM projects WHERE featured = 1 ORDER BY created_at DESC');

// Database functions
export const projectDB = {
  // Get all projects
  getAll(): Project[] {
    const rows = getAllProjects.all() as any[];
    return rows.map(row => ({
      ...row,
      technologies: JSON.parse(row.technologies),
      featured: Boolean(row.featured)
    }));
  },

  // Get project by ID
  getById(id: number): Project | null {
    const row = getProject.get(id) as any;
    if (!row) return null;
    
    return {
      ...row,
      technologies: JSON.parse(row.technologies),
      featured: Boolean(row.featured)
    };
  },

  // Get featured projects
  getFeatured(): Project[] {
    const rows = getFeaturedProjects.all() as any[];
    return rows.map(row => ({
      ...row,
      technologies: JSON.parse(row.technologies),
      featured: Boolean(row.featured)
    }));
  },

  // Create new project
  create(project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): number {
    const result = insertProject.run(
      project.title,
      project.description,
      JSON.stringify(project.technologies),
      project.live_url || null,
      project.code_url || null,
      project.featured ? 1 : 0,
      project.image_path || null
    );
    return result.lastInsertRowid as number;
  },

  // Update project
  update(id: number, project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): boolean {
    const result = updateProject.run(
      project.title,
      project.description,
      JSON.stringify(project.technologies),
      project.live_url || null,
      project.code_url || null,
      project.featured ? 1 : 0,
      project.image_path || null,
      id
    );
    return result.changes > 0;
  },

  // Delete project
  delete(id: number): boolean {
    const result = deleteProject.run(id);
    return result.changes > 0;
  },

  // Get database stats
  getStats() {
    const totalProjects = db.prepare('SELECT COUNT(*) as count FROM projects').get() as any;
    const featuredProjects = db.prepare('SELECT COUNT(*) as count FROM projects WHERE featured = 1').get() as any;
    
    return {
      total: totalProjects.count,
      featured: featuredProjects.count
    };
  }
};

export default db; 