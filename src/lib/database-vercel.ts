// Vercel-compatible database using environment variables
// This is a simple solution for portfolio data storage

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

// In-memory storage for development
let inMemoryProjects: Project[] = [];

let nextId = 1;

// Get projects from environment variable or use in-memory for development
const getProjectsFromEnv = (): Project[] => {
  try {
    const projectsData = import.meta.env.PORTFOLIO_PROJECTS;
    if (!projectsData) {
      console.warn('PORTFOLIO_PROJECTS environment variable not found, using in-memory storage');
      return inMemoryProjects;
    }
    return JSON.parse(projectsData);
  } catch (error) {
    console.error('Error parsing projects from environment:', error);
    console.error('PORTFOLIO_PROJECTS value:', import.meta.env.PORTFOLIO_PROJECTS);
    return inMemoryProjects;
  }
};

// For Vercel deployment, we'll use a read-only approach with projects stored in env vars
export const projectDB = {
  // Get all projects
  getAll(): Project[] {
    if (import.meta.env.PORTFOLIO_PROJECTS) {
      return getProjectsFromEnv();
    }
    return inMemoryProjects;
  },

  // Get project by ID
  getById(id: number): Project | null {
    const projects = import.meta.env.PORTFOLIO_PROJECTS ? getProjectsFromEnv() : inMemoryProjects;
    return projects.find(p => p.id === id) || null;
  },

  // Get featured projects
  getFeatured(): Project[] {
    const projects = import.meta.env.PORTFOLIO_PROJECTS ? getProjectsFromEnv() : inMemoryProjects;
    return projects.filter(p => p.featured);
  },

  // For development, use in-memory storage. For production, these are no-ops
  create(project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): number {
    if (import.meta.env.PORTFOLIO_PROJECTS) {
      console.warn('Create operation not supported in Vercel deployment');
      return 0;
    }
    
    const newProject: Project = {
      ...project,
      id: nextId++,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    
    inMemoryProjects.push(newProject);
    return newProject.id!;
  },

  update(id: number, project: Partial<Project>): boolean {
    if (import.meta.env.PORTFOLIO_PROJECTS) {
      console.warn('Update operation not supported in Vercel deployment');
      return false;
    }
    
    const index = inMemoryProjects.findIndex(p => p.id === id);
    if (index === -1) return false;
    
    inMemoryProjects[index] = {
      ...inMemoryProjects[index],
      ...project,
      id,
      updated_at: new Date().toISOString()
    };
    
    return true;
  },

  delete(id: number): boolean {
    if (import.meta.env.PORTFOLIO_PROJECTS) {
      console.warn('Delete operation not supported in Vercel deployment');
      return false;
    }
    
    const index = inMemoryProjects.findIndex(p => p.id === id);
    if (index === -1) return false;
    
    inMemoryProjects.splice(index, 1);
    return true;
  },

  // Get database stats
  getStats() {
    const projects = import.meta.env.PORTFOLIO_PROJECTS ? getProjectsFromEnv() : inMemoryProjects;
    return {
      total: projects.length,
      featured: projects.filter(p => p.featured).length
    };
  }
}; 