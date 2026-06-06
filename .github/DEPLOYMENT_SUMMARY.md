# GitHub Pages Deployment - Configuration Summary

This document provides a technical summary of the GitHub Pages deployment configuration for the HR Case Management System.

## Deployment Architecture

```
Developer Push (main branch)
       ↓
GitHub Actions Workflow Triggered
       ↓
Build Process (Node.js 20, npm ci, npm run build)
       ↓
Environment Variable Set: VITE_BASE_PATH=/<repo-name>/
       ↓
Vite Build with Base Path Configuration
       ↓
Upload dist/ folder as artifact
       ↓
Deploy to GitHub Pages
       ↓
Site Live at: https://<user>.github.io/<repo-name>/
```

## Configuration Files

### 1. GitHub Actions Workflow
**File:** `.github/workflows/deploy.yml`

**Key Configuration:**
```yaml
env:
  VITE_BASE_PATH: /${{ github.event.repository.name }}/
```

**What it does:**
- Triggers on push to `main` or `master` branch
- Sets up Node.js 20 environment
- Installs dependencies with `npm ci`
- Builds with dynamic repository-based base path
- Uploads and deploys to GitHub Pages

**Permissions:**
- `contents: read` - Read repository contents
- `pages: write` - Write to GitHub Pages
- `id-token: write` - OIDC token for deployment

### 2. Vite Configuration
**File:** `vite.config.ts`

**Key Configuration:**
```typescript
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  // ...
})
```

**What it does:**
- Uses `VITE_BASE_PATH` environment variable if set
- Falls back to `/` for local development
- Ensures all assets use correct base path in production
- Configures build output and source maps

### 3. React Router Configuration
**File:** `src/App.tsx`

**Key Configuration:**
```typescript
const basePath = import.meta.env.VITE_BASE_PATH || '/';

<BrowserRouter basename={basePath}>
  {/* routes */}
</BrowserRouter>
```

**What it does:**
- Reads base path from Vite environment variable
- Configures React Router with correct basename
- Ensures all route navigation uses correct path prefix

### 4. Jekyll Bypass
**File:** `public/.nojekyll`

**What it does:**
- Empty file that prevents GitHub Pages from processing site with Jekyll
- Ensures files/folders starting with `_` are served correctly
- Allows proper SPA routing

## Environment Variables

### Build Time
- `VITE_BASE_PATH` - Set by GitHub Actions workflow
  - Format: `/<repository-name>/`
  - Example: `/hr-case-management/`
  - Used by Vite to configure base path for all assets and routes

### Runtime
- `import.meta.env.VITE_BASE_PATH` - Available in React application
  - Accessed via Vite's `import.meta.env` API
  - Used by React Router for basename configuration

## Deployment Flow

### 1. Developer Commits and Pushes
```bash
git add .
git commit -m "Update application"
git push origin main
```

### 2. GitHub Actions Workflow Starts
- **Trigger:** Push event detected on main branch
- **Runner:** Ubuntu latest virtual machine
- **Node Version:** 20.x with npm cache

### 3. Build Process
```bash
# 1. Checkout code
git checkout

# 2. Setup Node.js
node --version # 20.x

# 3. Install dependencies (from package-lock.json)
npm ci

# 4. Build with environment variable
export VITE_BASE_PATH=/<repo-name>/
npm run build
```

### 4. Artifact Upload
- **Location:** `./dist` folder
- **Contents:** Compiled HTML, CSS, JS, and assets
- **Action:** `actions/upload-pages-artifact@v3`

### 5. Deployment
- **Environment:** `github-pages`
- **Action:** `actions/deploy-pages@v4`
- **Output:** Live URL at GitHub Pages

## URL Structure

### Production URL Pattern
```
https://<username>.github.io/<repository-name>/
```

### Route Examples
```
Base:        https://user.github.io/hr-app/
Dashboard:   https://user.github.io/hr-app/dashboard
Submit:      https://user.github.io/hr-app/submit
Review:      https://user.github.io/hr-app/review
Analytics:   https://user.github.io/hr-app/analytics
Errors:      https://user.github.io/hr-app/errors
```

### Asset URLs
```
Main JS:     https://user.github.io/hr-app/assets/index-[hash].js
Main CSS:    https://user.github.io/hr-app/assets/index-[hash].css
Images:      https://user.github.io/hr-app/images/[name]
```

## Build Output Structure

```
dist/
├── index.html                    # Entry point
├── assets/
│   ├── index-[hash].js          # Main JavaScript bundle
│   ├── index-[hash].css         # Main CSS bundle
│   └── [chunk]-[hash].js        # Code-split chunks
├── .nojekyll                     # Jekyll bypass
└── [other static assets]
```

## How Base Path Works

### Without Base Path (Development)
```
Local:     http://localhost:5173/
Routes:    /dashboard, /submit, /review
Assets:    /assets/index.js
```

### With Base Path (Production)
```
Production: https://user.github.io/hr-app/
Routes:     /hr-app/dashboard, /hr-app/submit
Assets:     /hr-app/assets/index.js
```

### Vite Transformation
Vite automatically prepends the base path to:
- All `import` statements for assets
- All `<link>` tags for CSS
- All `<script>` tags for JS
- All references in CSS (images, fonts, etc.)
- All route paths when used with React Router's basename

## Deployment Triggers

### Automatic Triggers
1. **Push to main branch**
   ```bash
   git push origin main
   ```

2. **Push to master branch**
   ```bash
   git push origin master
   ```

### Manual Triggers
1. **Via GitHub UI**
   - Actions tab → Deploy to GitHub Pages → Run workflow

2. **Via GitHub CLI**
   ```bash
   gh workflow run deploy.yml
   ```

## Concurrency Control

```yaml
concurrency:
  group: "pages"
  cancel-in-progress: false
```

**Behavior:**
- Only one deployment runs at a time
- Queued deployments wait for current deployment to finish
- Ensures deployments complete in order
- Prevents race conditions

## Caching Strategy

### Build Cache
```yaml
- uses: actions/setup-node@v4
  with:
    cache: 'npm'
```

**Benefits:**
- Caches `node_modules` based on `package-lock.json`
- Faster subsequent builds (typically 30-60 seconds faster)
- Reduces bandwidth usage

### No Artifact Cache
- Build artifacts are uploaded fresh each time
- Ensures latest changes are always deployed
- No stale content issues

## Error Handling

### Build Failures
- Workflow stops at build step
- Deployment does not occur
- Previous version remains live
- Error logs available in Actions tab

### Deployment Failures
- Build succeeds but deployment fails
- Usually indicates GitHub Pages configuration issue
- Check repository settings
- Verify permissions

## Monitoring and Debugging

### View Deployment Status
1. **Actions Tab**
   - Shows all workflow runs
   - Click run to see detailed logs
   - See step-by-step execution

2. **Commit List**
   - Each commit shows deployment status
   - ✓ = Successful
   - ✗ = Failed
   - ⚪ = In progress

### Debug Build Issues
```bash
# Run locally to reproduce
VITE_BASE_PATH=/your-repo-name/ npm run build

# Check output
ls -la dist/
```

### Debug Routing Issues
- Check browser console for 404 errors
- Verify `.nojekyll` file exists in dist
- Confirm base path matches repository name
- Test with incognito window (no cache)

## Security Considerations

### Workflow Permissions
- Minimal required permissions granted
- Read-only for repository contents
- Write access only for Pages deployment
- OIDC token for secure deployment

### Secrets
- No secrets required for basic deployment
- GitHub automatically provides `GITHUB_TOKEN`
- Additional secrets can be added for API keys if needed

### Content Security
- All code is public (GitHub Pages serves public content)
- No server-side processing
- All data stored client-side in localStorage
- No backend authentication

## Performance Optimization

### Build Optimization
- Vite's automatic code splitting
- Tree shaking for unused code
- Minification of JS and CSS
- Source maps for debugging

### Deployment Optimization
- Compressed artifact upload
- CDN distribution via GitHub Pages
- HTTP/2 support
- Automatic HTTPS

## Troubleshooting Reference

| Issue | Solution |
|-------|----------|
| 404 on routes | Check `.nojekyll` exists, verify base path |
| Assets not loading | Verify `VITE_BASE_PATH` in workflow |
| Build fails | Check `npm run build` locally |
| Deployment fails | Verify GitHub Pages settings |
| Changes not showing | Clear cache, wait 3-5 minutes |
| Workflow not running | Check branch name (main vs master) |

## Alternative Configurations

### For Custom Domain
```yaml
# In deploy.yml
env:
  VITE_BASE_PATH: /  # Root path for custom domain
```

### For Root Deployment
If deploying to root (e.g., username.github.io):
```yaml
env:
  VITE_BASE_PATH: /  # No subdirectory needed
```

### For Preview Deployments
Create additional workflow for PR previews:
```yaml
on:
  pull_request:
    branches: [main]
```

## Maintenance

### Updating Actions Versions
Periodically update action versions:
```yaml
uses: actions/checkout@v4        # Check for v5, v6, etc.
uses: actions/setup-node@v4       # Check for updates
uses: actions/configure-pages@v4  # Check for updates
uses: actions/upload-pages-artifact@v3
uses: actions/deploy-pages@v4
```

### Updating Node Version
To use a different Node.js version:
```yaml
- uses: actions/setup-node@v4
  with:
    node-version: '20'  # Change to '18', '22', etc.
```

## Testing Deployment Locally

```bash
# Build with production config
VITE_BASE_PATH=/test-repo/ npm run build

# Serve locally
npx serve dist -p 5000

# Access with base path
# http://localhost:5000/test-repo/
```

---

**This configuration provides robust, automated deployment to GitHub Pages with proper path handling for subdirectory deployment.**
