import bcrypt from 'bcrypt';

const generatePassword = async (plainPassword: string) => {
  const saltRounds = 12; // Higher number = more secure but slower
  const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
  return hashedPassword;
};

// Get password from command line argument or prompt
const password = process.argv[2];

if (!password) {
  console.log('❌ Please provide a password as an argument');
  console.log('Usage: bun run src/scripts/generate-password.ts "your-password-here"');
  process.exit(1);
}

if (password.length < 8) {
  console.log('❌ Password must be at least 8 characters long');
  process.exit(1);
}

console.log('🔐 Generating hashed password...');

generatePassword(password)
  .then(hashedPassword => {
    console.log('\n✅ Password hashed successfully!');
    console.log('\n📋 Add this to your .env file:');
    console.log(`ADMIN_PASSWORD_HASH="${hashedPassword}"`);
    console.log('\n🔒 Original password will not be stored anywhere.');
    console.log('💡 Make sure to add ADMIN_PASSWORD_HASH to your .env file and restart your server.');
  })
  .catch(error => {
    console.error('❌ Error generating password:', error);
    process.exit(1);
  }); 