# GitHub Pages Setup - Quick Guide

This is a quick reference guide for deploying the HR Case Management System to GitHub Pages.

## Prerequisites

- GitHub account
- Repository with this code pushed to GitHub
- Repository must be public (or GitHub Pro for private repos)

## One-Time Setup (5 Minutes)

### Step 1: Push Code to GitHub

If you haven't already pushed your code:

```bash
# Initialize git (if not already done)
git init

# Add remote repository
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git

# Add all files
git add .

# Commit
git commit -m "Initial commit with deployment setup"

# Push to main branch
git push -u origin main
```

### Step 2: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** (tab at the top)
3. Click **Pages** (in the left sidebar under "Code and automation")
4. Under **Source**, select: **GitHub Actions**
5. That's it! No need to click save - it's automatic

### Step 3: Wait for Deployment

1. Go to the **Actions** tab in your repository
2. You should see a workflow running: "Deploy to GitHub Pages"
3. Wait 2-3 minutes for it to complete (green checkmark)
4. Your site is now live!

## Accessing Your Deployed Site

Your application will be available at:

```
https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/
```

Example:
- Username: `johnsmith`
- Repository: `hr-case-management`
- URL: `https://johnsmith.github.io/hr-case-management/`

## Updating Your Deployed Site

Every time you push to the `main` branch, your site automatically updates:

```bash
# Make your changes
git add .
git commit -m "Updated feature X"
git push origin main

# Wait 2-3 minutes
# Your site will be updated automatically
```

## Manual Trigger

You can also manually trigger a deployment:

1. Go to **Actions** tab
2. Click "Deploy to GitHub Pages" in the left sidebar
3. Click **Run workflow** button (on the right)
4. Select branch (usually `main`)
5. Click green **Run workflow** button

## Troubleshooting

### "Actions" tab shows error

**Check the error message in the workflow log:**
1. Click on the failed workflow run
2. Click on the "build" or "deploy" job
3. Read the error message
4. Common issues:
   - Missing dependencies: Run `npm install` locally and commit `package-lock.json`
   - Build errors: Run `npm run build` locally to see the error
   - Permissions: Ensure repository settings allow Actions

### Site shows 404 error

**Wait a few minutes** - GitHub Pages can take up to 10 minutes to fully deploy.

**If still not working:**
1. Go to **Settings** → **Pages**
2. Verify **Source** is set to **GitHub Actions**
3. Check that the workflow completed successfully in the **Actions** tab
4. Try accessing the URL in an incognito window (clears cache)

### Changes not showing on site

**Solutions:**
1. Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R)
2. Wait 3-5 minutes for deployment to complete
3. Check the Actions tab to ensure deployment finished
4. Verify your changes were pushed: Check the commit on GitHub

### Page refreshes return 404

This is expected with client-side routing. The application handles this automatically, but if you still see issues:

1. Ensure `.nojekyll` file exists in the `public` folder
2. Check that `vite.config.ts` has the correct `base` configuration
3. Verify `App.tsx` uses `basename` from environment variables

### Assets not loading (CSS/JS)

**Check base path configuration:**
1. Open `.github/workflows/deploy.yml`
2. Verify `VITE_BASE_PATH` is set to `/${{ github.event.repository.name }}/`
3. Ensure `vite.config.ts` uses `process.env.VITE_BASE_PATH`

## Configuration Files

The deployment uses these files (already configured):

✅ `.github/workflows/deploy.yml` - GitHub Actions workflow
✅ `vite.config.ts` - Vite build configuration with base path
✅ `public/.nojekyll` - Prevents Jekyll processing
✅ `App.tsx` - React Router with basename support
✅ `.gitignore` - Excludes build artifacts

## Environment Variables

The workflow automatically sets:
- `VITE_BASE_PATH=/<repository-name>/`

This ensures all routes and assets work correctly under the GitHub Pages subdirectory.

## Monitoring Deployments

### Via Actions Tab
1. Go to **Actions** tab
2. See all deployment runs with status (success/failure)
3. Click any run to see detailed logs

### Via Commits
1. Go to **Commits** or **Code** tab
2. Each commit shows a checkmark (✓) or X (✗) for deployment status
3. Click the icon to see the workflow run

## Local Testing with Production Configuration

Test locally with the same configuration as production:

```bash
# Install dependencies
npm install

# Build with production base path
VITE_BASE_PATH=/your-repo-name/ npm run build

# Preview the production build
npm run preview

# Access at: http://localhost:4173/your-repo-name/
```

## Advanced: Custom Domain

To use a custom domain instead of GitHub Pages URL:

1. **Add CNAME file:**
   ```bash
   echo "yourdomain.com" > public/CNAME
   git add public/CNAME
   git commit -m "Add custom domain"
   git push
   ```

2. **Configure DNS:**
   - Add A records pointing to GitHub's IPs:
     - 185.199.108.153
     - 185.199.109.153
     - 185.199.110.153
     - 185.199.111.153
   - Or add CNAME record: `YOUR-USERNAME.github.io`

3. **Enable in GitHub:**
   - Go to **Settings** → **Pages**
   - Enter your domain in **Custom domain**
   - Check **Enforce HTTPS**

4. **Update configuration:**
   - For custom domain, the base path should be `/`
   - Update `vite.config.ts` if needed

## Security Notes

- This application stores data in browser localStorage
- No sensitive data is sent to servers
- All processing happens client-side
- For production use with real data, implement backend security

## Cost

GitHub Pages is **FREE** for:
- Public repositories (unlimited)
- Private repositories (with GitHub Pro/Team/Enterprise)

No credit card required!

## Support

- **GitHub Pages Docs:** https://docs.github.com/en/pages
- **GitHub Actions Docs:** https://docs.github.com/en/actions
- **Vite Deployment:** https://vitejs.dev/guide/static-deploy.html

For detailed deployment information, see [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## Quick Checklist

Before pushing to GitHub:

- [ ] Code is committed locally
- [ ] Repository exists on GitHub
- [ ] `.github/workflows/deploy.yml` exists
- [ ] `public/.nojekyll` exists
- [ ] `vite.config.ts` has base path configuration
- [ ] `npm run build` works locally
- [ ] Ready to push to `main` branch

After pushing:

- [ ] GitHub Pages enabled in Settings → Pages
- [ ] Source set to "GitHub Actions"
- [ ] Workflow running in Actions tab
- [ ] Deployment completed successfully (green checkmark)
- [ ] Site accessible at GitHub Pages URL
- [ ] All routes work correctly
- [ ] Assets load properly

---

**You're all set! Your HR Case Management System is now live on GitHub Pages! 🎉**
