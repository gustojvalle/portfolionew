import type { APIRoute } from 'astro';
import fs from 'fs';
import path from 'path';

export const POST: APIRoute = async ({ request, cookies }) => {
  // Check authentication
  const session = cookies.get('admin_session');
  if (!session || session.value !== 'authenticated') {
    return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const { projectIds } = await request.json();
    
    // Validate input
    if (!Array.isArray(projectIds)) {
      return new Response(JSON.stringify({ success: false, error: 'Invalid project IDs' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Read current site.json
    const configPath = path.join(process.cwd(), 'src/config/site.json');
    const configData = JSON.parse(fs.readFileSync(configPath, 'utf8'));

    // Update the featured projects configuration
    configData.projects.featured.projectIds = projectIds.map(id => parseInt(id, 10));

    // Write back to file
    fs.writeFileSync(configPath, JSON.stringify(configData, null, 2));

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Featured projects configuration updated successfully',
      projectIds: configData.projects.featured.projectIds
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error updating featured projects config:', error);
    return new Response(JSON.stringify({ success: false, error: 'Failed to update configuration' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}; 