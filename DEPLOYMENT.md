# Deployment Guide - HR Case Management System

This guide explains how to deploy the HR Case Management System to GitHub Pages.

## Prerequisites

1. **GitHub Account**: You need a GitHub account
2. **Repository**: Your code must be in a GitHub repository
3. **Node.js**: Version 18 or higher (for local testing)

## GitHub Pages Deployment

### Automatic Deployment Setup

The repository is configured with GitHub Actions for automatic deployment to GitHub Pages.

#### Step 1: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** → **Pages** (in the left sidebar)
3. Under **Source**, select:
   - **Source**: GitHub Actions
4. Click **Save**

#### Step 2: Push to Main Branch

The deployment workflow (`.github/workflows/deploy.yml`) automatically triggers when you push to the `main` or `master` branch:

```bash
git add .
git commit -m "Initial deployment setup"
git push origin main
```

#### Step 3: Monitor Deployment

1. Go to the **Actions** tab in your GitHub repository
2. You'll see the "Deploy to GitHub Pages" workflow running
3. Wait for it to complete (typically 2-3 minutes)
4. Once complete, your site will be live at:
   ```
   https://<your-username>.github.io/<repository-name>/
   ```

### How It Works

The deployment workflow (`.github/workflows/deploy.yml`) performs the following:

1. **Checkout**: Clones your repository
2. **Setup Node.js**: Installs Node.js v20
3. **Install Dependencies**: Runs `npm ci`
4. **Build**: Runs `npm run build` with `VITE_BASE_PATH=/<repo-name>/`
5. **Upload Artifact**: Uploads the `dist` folder
6. **Deploy**: Deploys to GitHub Pages

### Environment Variables

The workflow automatically sets:
- `VITE_BASE_PATH: /${{ github.event.repository.name }}/`

This ensures all routes and assets work correctly under the repository subdirectory.

### Vite Configuration

The `vite.config.ts` is already configured to use the base path:

```typescript
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  // ... other config
})
```

### React Router Configuration

The `App.tsx` uses the basename from environment variables:

```typescript
const basePath = import.meta.env.VITE_BASE_PATH || '/';

<BrowserRouter basename={basePath}>
  {/* routes */}
</BrowserRouter>
```

## Manual Deployment

If you need to deploy manually:

```bash
# Build with the correct base path
VITE_BASE_PATH=/your-repo-name/ npm run build

# The dist folder is ready to deploy
# You can use any static hosting service
```

## Troubleshooting

### 404 Errors on Page Refresh

**Problem**: Refreshing the page on routes like `/dashboard` or `/analytics` returns a 404 error.

**Solution**: GitHub Pages doesn't natively support client-side routing. The workflow is configured to handle this automatically, but if you still have issues:

1. Ensure the `.nojekyll` file exists in the `public` folder
2. Check that the `base` path in `vite.config.ts` matches your repository name

### Assets Not Loading

**Problem**: CSS, JS, or images not loading.

**Solution**:
1. Verify `VITE_BASE_PATH` is set correctly in the workflow
2. Check that `vite.config.ts` has `base: process.env.VITE_BASE_PATH || '/'`
3. Ensure all asset imports use relative paths

### Workflow Fails

**Problem**: GitHub Actions workflow fails during build or deployment.

**Solutions**:
1. **Check Dependencies**: Ensure `package.json` has all required dependencies
2. **Node Version**: The workflow uses Node.js 20. If your project requires a different version, update `.github/workflows/deploy.yml`
3. **Build Errors**: Check the Actions log for specific build errors
4. **Permissions**: Ensure the repository has proper permissions set (see workflow file)

### Deployment Not Updating

**Problem**: Changes aren't reflected on the live site.

**Solutions**:
1. Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R)
2. Check the Actions tab to ensure the workflow ran successfully
3. Wait a few minutes for CDN propagation
4. Verify you pushed to the correct branch (`main` or `master`)

## Local Testing with Base Path

To test locally with the same base path as production:

```bash
# Test with base path
VITE_BASE_PATH=/your-repo-name/ npm run dev

# Access at http://localhost:5173/your-repo-name/
```

## Custom Domain (Optional)

To use a custom domain with GitHub Pages:

1. Go to **Settings** → **Pages**
2. Enter your custom domain under **Custom domain**
3. Follow GitHub's instructions to configure DNS records
4. Update `vite.config.ts` to use root path for custom domains:

```typescript
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/', // Will use '/' for custom domain
  // ... other config
})
```

## Deployment Checklist

Before deploying, ensure:

- [ ] All code is committed and pushed to GitHub
- [ ] `npm run build` runs successfully locally
- [ ] GitHub Pages is enabled in repository settings
- [ ] Workflow permissions are correctly set
- [ ] `.nojekyll` file exists in `public` folder
- [ ] `vite.config.ts` has correct base path configuration
- [ ] `App.tsx` uses basename from environment variables
- [ ] All environment variables are properly configured

## Continuous Deployment

The workflow is configured for continuous deployment:

- **Automatic**: Every push to `main`/`master` triggers deployment
- **Manual**: You can also trigger deployment manually from the Actions tab

To manually trigger:
1. Go to **Actions** tab
2. Click "Deploy to GitHub Pages"
3. Click **Run workflow** button
4. Select branch and click **Run workflow**

## Alternative Deployment Options

This application can also be deployed to:

### Vercel
```bash
npm install -g vercel
vercel --prod
```

### Netlify
```bash
npm run build
# Drag and drop the dist folder to Netlify
```

### Traditional Web Server
1. Build the project: `npm run build`
2. Upload the `dist` folder contents to your web server
3. Configure the server to serve `index.html` for all routes

## Security Considerations

### Client-Side Data Storage

This application uses `localStorage` for data persistence:
- **Development/Demo**: Suitable for testing and demonstrations
- **Production**: Consider implementing:
  - Server-side data persistence
  - User authentication
  - Secure API endpoints
  - Database backend

### Environment Variables

For production deployments with sensitive data:
1. Use GitHub Secrets for API keys
2. Add secrets in **Settings** → **Secrets and variables** → **Actions**
3. Reference in workflow: `${{ secrets.YOUR_SECRET_NAME }}`

## Performance Optimization

The build is optimized by default with:
- Code splitting
- Minification
- Tree shaking
- Source maps (for debugging)

To further optimize:
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.logs in production
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
})
```

## Monitoring Deployed Application

After deployment, monitor:
1. **Console Errors**: Check browser console on live site
2. **Error Dashboard**: Access `/errors` to view logged errors
3. **Analytics**: Monitor usage via the Analytics dashboard
4. **GitHub Actions**: Review deployment logs for issues

## Updating the Deployment

To update your deployed application:

```bash
# Make your changes
git add .
git commit -m "Your changes description"
git push origin main

# Deployment happens automatically
# Check Actions tab for progress
```

## Rollback Procedure

If you need to rollback to a previous version:

1. Go to **Actions** tab
2. Find the successful deployment you want to rollback to
3. Click on it, then click **Re-run all jobs**
4. Or revert the commit:
   ```bash
   git revert <commit-hash>
   git push origin main
   ```

## Support and Resources

- [GitHub Pages Documentation](https://docs.github.com/en/pages)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

---

## Quick Reference

### Deploy to GitHub Pages
```bash
# 1. Enable GitHub Pages in repository settings
# 2. Push to main branch
git push origin main

# 3. Check deployment at:
# https://<username>.github.io/<repo-name>/
```

### Local Build Test
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables Used
- `VITE_BASE_PATH`: Set automatically by workflow to `/<repo-name>/`

### Important Files
- `.github/workflows/deploy.yml` - Deployment workflow
- `vite.config.ts` - Vite configuration with base path
- `public/.nojekyll` - Prevents Jekyll processing
- `App.tsx` - Router configuration with basename

---

**Note**: After first deployment, it may take a few minutes for GitHub Pages to be fully set up and the site to become available.
