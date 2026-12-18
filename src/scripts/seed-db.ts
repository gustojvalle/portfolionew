import { projectDB } from '../lib/database-adapter.js';

const sampleProjects = [
  {
    title: "E-Commerce Platform",
    description: "A full-stack e-commerce solution built with React and Node.js. Features include user authentication, payment processing, inventory management, and admin dashboard.",
    technologies: ["React", "Node.js", "MongoDB", "Stripe API"],
    live_url: "https://example-ecommerce.com",
    code_url: "https://github.com/yourname/ecommerce-platform",
    featured: true,
    image_path: "/images/projects/ecommerce.jpg"
  },
  {
    title: "Task Management App",
    description: "A productivity app with drag-and-drop functionality, team collaboration, and real-time updates using WebSocket connections.",
    technologies: ["React", "TypeScript", "Socket.io", "Express"],
    live_url: "https://example-taskmanager.com",
    code_url: "https://github.com/yourname/task-manager",
    featured: false,
    image_path: "/images/projects/taskmanager.jpg"
  },
  {
    title: "Weather Dashboard",
    description: "A responsive weather application with location-based forecasts, interactive maps, and weather alerts using multiple APIs.",
    technologies: ["JavaScript", "CSS Grid", "Weather API", "Geolocation"],
    live_url: "https://example-weather.com",
    code_url: "https://github.com/yourname/weather-dashboard",
    featured: false,
    image_path: "/images/projects/weather.jpg"
  },
  {
    title: "Personal Portfolio",
    description: "A responsive portfolio website built with Astro, featuring optimized performance, dark mode, and interactive animations.",
    technologies: ["Astro", "TypeScript", "CSS Animations", "Responsive"],
    live_url: "https://yourportfolio.com",
    code_url: "https://github.com/yourname/portfolio",
    featured: false,
    image_path: "/images/projects/portfolio.jpg"
  },
  {
    title: "Blog Platform",
    description: "A modern blog platform with markdown support, comment system, user authentication, and SEO optimization.",
    technologies: ["Next.js", "Prisma", "PostgreSQL", "NextAuth"],
    live_url: "https://example-blog.com",
    code_url: "https://github.com/yourname/blog-platform",
    featured: false,
    image_path: "/images/projects/blog.jpg"
  },
  {
    title: "API Analytics Dashboard",
    description: "A comprehensive dashboard for monitoring API performance, usage statistics, and real-time error tracking with data visualization.",
    technologies: ["Vue.js", "D3.js", "Python", "FastAPI"],
    live_url: "https://example-analytics.com",
    code_url: "https://github.com/yourname/api-dashboard",
    featured: false,
    image_path: "/images/projects/analytics.jpg"
  }
];

export async function seedDatabase() {
  console.log('🌱 Seeding database with sample projects...');
  
  try {
    // Clear existing projects (optional - remove this if you want to keep existing data)
    console.log('📝 Clearing existing projects...');
    const existingProjects = await projectDB.getAll();
    for (const project of existingProjects) {
      if (project.id) {
        await projectDB.delete(project.id);
      }
    }

    // Insert sample projects
    console.log('➕ Adding sample projects...');
    for (const project of sampleProjects) {
      const projectId = await projectDB.create(project);
      console.log(`✅ Created project: ${project.title} (ID: ${projectId})`);
    }

    // Show stats
    const stats = await projectDB.getStats();
    console.log(`\n📊 Database Stats:`);
    console.log(`   Total projects: ${stats.total}`);
    console.log(`   Featured projects: ${stats.featured}`);
    
    console.log('\n🎉 Database seeding completed successfully!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
} 