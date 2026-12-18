import { projectDB } from '../lib/database-adapter.js';

console.log('🗑️  Clearing database...');

try {
  // Get all projects
  const allProjects = await projectDB.getAll();
  
  if (allProjects.length === 0) {
    console.log('✅ Database is already empty');
    process.exit(0);
  }
  
  // Clear all projects
  for (const project of allProjects) {
    if (project.id) {
      await projectDB.delete(project.id);
    }
  }
  
  // Show stats
  const stats = await projectDB.getStats();
  console.log(`📊 Database cleared:`);
  console.log(`   Total projects: ${stats.total}`);
  console.log(`   Featured projects: ${stats.featured}`);
  
  console.log('\n🎉 Database cleared successfully!');
  console.log('💡 Your portfolio will now show the "Under Construction" message');
  
} catch (error) {
  console.error('❌ Error clearing database:', error);
  process.exit(1);
} 