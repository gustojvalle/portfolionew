import type { APIRoute } from 'astro';
import { projectDB } from '../../lib/database-adapter';

// Helper function to check authentication
function checkAuth(cookies: any) {
  const session = cookies.get('admin_session');
  return session && session.value === 'authenticated';
}

// GET - Get all projects
export const GET: APIRoute = async ({ cookies }) => {
  if (!checkAuth(cookies)) {
    return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const projects = await projectDB.getAll();
    return new Response(JSON.stringify({ success: true, projects }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: 'Failed to fetch projects' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

// POST - Create new project
export const POST: APIRoute = async ({ request, cookies }) => {
  if (!checkAuth(cookies)) {
    return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const data = await request.json();
    
    // Validate required fields
    if (!data.title || !data.description || !data.technologies) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Title, description, and technologies are required' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Parse technologies if it's a string
    let technologies = data.technologies;
    if (typeof technologies === 'string') {
      technologies = technologies.split(',').map((t: string) => t.trim()).filter(Boolean);
    }

    const projectData = {
      title: data.title,
      description: data.description,
      technologies: technologies,
      live_url: data.live_url || null,
      code_url: data.code_url || null,
      featured: Boolean(data.featured),
      image_path: data.image_path || null
    };

    const projectId = await projectDB.create(projectData);

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Project created successfully',
      projectId 
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error creating project:', error);
    return new Response(JSON.stringify({ success: false, error: 'Failed to create project' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

// PUT - Update existing project
export const PUT: APIRoute = async ({ request, cookies }) => {
  if (!checkAuth(cookies)) {
    return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const data = await request.json();
    
    if (!data.id) {
      return new Response(JSON.stringify({ success: false, error: 'Project ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Parse technologies if it's a string
    let technologies = data.technologies;
    if (typeof technologies === 'string') {
      technologies = technologies.split(',').map((t: string) => t.trim()).filter(Boolean);
    }

    const projectData = {
      title: data.title,
      description: data.description,
      technologies: technologies,
      live_url: data.live_url || null,
      code_url: data.code_url || null,
      featured: Boolean(data.featured),
      image_path: data.image_path || null
    };

    const success = await projectDB.update(parseInt(data.id), projectData);

    if (success) {
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Project updated successfully' 
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      return new Response(JSON.stringify({ success: false, error: 'Project not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

  } catch (error) {
    console.error('Error updating project:', error);
    return new Response(JSON.stringify({ success: false, error: 'Failed to update project' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

// DELETE - Delete project
export const DELETE: APIRoute = async ({ request, cookies }) => {
  if (!checkAuth(cookies)) {
    return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const url = new URL(request.url);
    const projectId = url.searchParams.get('id');
    
    if (!projectId) {
      return new Response(JSON.stringify({ success: false, error: 'Project ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const success = await projectDB.delete(parseInt(projectId));

    if (success) {
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Project deleted successfully' 
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      return new Response(JSON.stringify({ success: false, error: 'Project not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

  } catch (error) {
    console.error('Error deleting project:', error);
    return new Response(JSON.stringify({ success: false, error: 'Failed to delete project' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}; 