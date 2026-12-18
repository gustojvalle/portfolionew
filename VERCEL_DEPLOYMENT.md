# Vercel Deployment Guide

This guide will help you deploy your portfolio to Vercel with proper configuration.

## Prerequisites

1. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
2. **GitHub Repository**: Push your code to GitHub
3. **Environment Variables**: Prepare your environment variables

## Deployment Steps

### 1. Connect to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Vercel will automatically detect it's an Astro project

### 2. Configure Environment Variables

In your Vercel project dashboard, go to **Settings > Environment Variables** and add:

#### Required Variables:
```env
ADMIN_USERNAME=admin
ADMIN_PASSWORD_HASH=your_bcrypt_hash_here
PORTFOLIO_PROJECTS=your_projects_json_here
```

#### Optional Variables (for device authorization):
```env
AUTHORIZED_DEVICE_FINGERPRINT=your_device_fingerprint
AUTHORIZED_DEVICE_IPS=your_ip_addresses
```

### 3. Set Up Projects Data

For the `PORTFOLIO_PROJECTS` environment variable, use the content from `sample-projects.json`:

1. **Copy the JSON**: Open `sample-projects.json` and copy the entire content
2. **Minify it**: Remove all whitespace and newlines (use an online JSON minifier)
3. **Add to Vercel**: Paste the minified JSON as the `PORTFOLIO_PROJECTS` value

Example minified format:
```json
[{"id":1,"title":"E-Commerce Platform","description":"A full-stack...","technologies":["React","Node.js"],"live_url":"https://...","featured":true}]
```

### 4. Generate Password Hash

If you haven't already, generate your password hash locally:

```bash
bun run generate-password "YourSecurePassword"
```

Copy the generated hash to the `ADMIN_PASSWORD_HASH` environment variable.

### 5. Deploy

1. Click **Deploy** in Vercel
2. Wait for the build to complete
3. Your portfolio will be live at `https://your-project.vercel.app`

## Important Notes

### Database Limitations

- **Local Development**: Uses SQLite with full CRUD operations
- **Vercel Production**: Uses environment variables (read-only)
- **Admin Panel**: Create/Edit/Delete functions are disabled on Vercel

### Admin Panel on Vercel

The admin panel will work for:
- ✅ **Login/Authentication**
- ✅ **Viewing projects**
- ✅ **Device authorization**
- ❌ **Creating new projects** (disabled)
- ❌ **Editing projects** (disabled)
- ❌ **Deleting projects** (disabled)

### Updating Projects

To update projects on Vercel:

1. **Edit** `sample-projects.json` locally
2. **Minify** the JSON
3. **Update** the `PORTFOLIO_PROJECTS` environment variable in Vercel
4. **Redeploy** (Vercel will auto-redeploy on git push)

## Alternative Database Solutions

For full CRUD functionality on Vercel, consider:

- **Vercel Postgres**: Built-in PostgreSQL database
- **PlanetScale**: MySQL-compatible serverless database
- **Supabase**: PostgreSQL with real-time features
- **MongoDB Atlas**: Cloud MongoDB

## Troubleshooting

### Build Errors
- Check that all environment variables are set
- Ensure `PORTFOLIO_PROJECTS` is valid JSON
- Verify the password hash is properly formatted

### Runtime Errors
- Check Vercel function logs in the dashboard
- Ensure environment variables are available at runtime
- Verify the JSON data structure matches the Project interface

### Admin Panel Issues
- Make sure `ADMIN_PASSWORD_HASH` is set correctly
- Check that device authorization variables are configured if enabled
- Remember that CRUD operations are read-only on Vercel

## Environment Variable Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `ADMIN_USERNAME` | Yes | Admin login username |
| `ADMIN_PASSWORD_HASH` | Yes | Bcrypt hash of admin password |
| `PORTFOLIO_PROJECTS` | Yes | JSON array of projects |
| `AUTHORIZED_DEVICE_FINGERPRINT` | No | Device fingerprint for authorization |
| `AUTHORIZED_DEVICE_IPS` | No | Comma-separated list of authorized IPs |

## Build Configuration

The project is already configured for Vercel with:
- ✅ **Vercel adapter** in `astro.config.mjs`
- ✅ **Database adapter** that switches between SQLite and environment variables
- ✅ **Serverless functions** for API routes
- ✅ **Static assets** optimization 