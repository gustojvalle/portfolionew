# Admin Password Setup

This project now uses bcrypt for secure password hashing instead of plain text passwords.

## Current Setup

Your admin credentials are now stored in the `.env` file:

- **Username**: `admin` (configurable via `ADMIN_USERNAME`)
- **Password**: `mySecurePassword123` (hashed in `ADMIN_PASSWORD_HASH`)

## Changing the Admin Password

To change your admin password:

1. **Generate a new password hash**:
   ```bash
   bun run generate-password "your-new-password-here"
   ```

2. **Copy the generated hash** from the output

3. **Update your `.env` file**:
   Replace the `ADMIN_PASSWORD_HASH` value with the new hash:
   ```env
   ADMIN_PASSWORD_HASH="$2b$12$newHashGoesHere..."
   ```

4. **Restart your server** for changes to take effect

## Security Features

- ✅ **Bcrypt hashing** with salt rounds of 12
- ✅ **Environment variables** for configuration
- ✅ **No plain text passwords** stored anywhere
- ✅ **Secure HTTP-only cookies** for sessions
- ✅ **Device authorization** for additional security

## Password Requirements

- Minimum 8 characters
- Use a mix of letters, numbers, and special characters
- Avoid common passwords

## Example Usage

```bash
# Generate password hash
bun run generate-password "MyStrongPassword2024"

# The script will output something like:
# ADMIN_PASSWORD_HASH="$2b$12$..."

# Add this to your .env file and restart the server
```

## Troubleshooting

If you get a "Server configuration error" when logging in:
1. Check that `ADMIN_PASSWORD_HASH` exists in your `.env` file
2. Make sure the hash is properly quoted
3. Restart your development server

## Available Scripts

- `bun run generate-password "password"` - Generate a bcrypt hash
- `bun run dev` - Start development server
- `bun run build` - Build for production
- `bun run seed-db` - Populate database with sample projects
- `bun run clear-db` - Clear all projects from database 