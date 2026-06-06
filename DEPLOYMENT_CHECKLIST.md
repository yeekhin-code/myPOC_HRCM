# GitHub Pages Deployment Checklist

Use this checklist to deploy your HR Case Management System to GitHub Pages.

## ✅ Pre-Deployment Checklist

### Code Preparation
- [ ] All code changes committed locally
- [ ] `npm run build` runs successfully
- [ ] Application tested locally (`npm run dev`)
- [ ] No critical errors in console
- [ ] All features working as expected

### GitHub Repository
- [ ] GitHub repository created
- [ ] Repository is public (or have GitHub Pro for private repos)
- [ ] Local git initialized (`git init`)
- [ ] Remote added (`git remote add origin <url>`)
- [ ] At least one commit made

### Configuration Files (Auto-verified)
- [ ] `.github/workflows/deploy.yml` exists ✓
- [ ] `public/.nojekyll` exists ✓
- [ ] `vite.config.ts` configured with base path ✓
- [ ] `App.tsx` uses basename ✓
- [ ] All dependencies installed (`node_modules/` exists) ✓

### Verification
Run the verification script:
```bash
./verify-deployment.sh
```
- [ ] All checks passed (see script output)

## 🚀 Deployment Steps

### Step 1: Push to GitHub
```bash
# Stage all files
git add .

# Commit with descriptive message
git commit -m "Setup GitHub Pages deployment"

# Push to main branch
git push origin main
```
- [ ] Code pushed successfully
- [ ] No git errors

### Step 2: Enable GitHub Pages
1. Go to repository on GitHub
2. Click **Settings** tab
3. Click **Pages** in left sidebar
4. Under **Source**, select **GitHub Actions**
- [ ] GitHub Pages enabled
- [ ] Source set to "GitHub Actions"

### Step 3: Monitor Deployment
1. Go to **Actions** tab
2. Watch "Deploy to GitHub Pages" workflow
- [ ] Workflow started automatically
- [ ] Build job completed (green checkmark)
- [ ] Deploy job completed (green checkmark)

### Step 4: Verify Live Site
Access your site at: `https://<username>.github.io/<repo-name>/`
- [ ] Site loads successfully
- [ ] Dashboard visible
- [ ] Navigation works (all routes)
- [ ] Assets load correctly (CSS, JS)
- [ ] Can create new application
- [ ] Can view application details
- [ ] Analytics page loads
- [ ] Error dashboard loads
- [ ] No 404 errors on page refresh

## 🔄 Post-Deployment Checklist

### Functionality Testing
- [ ] Create test application
- [ ] Navigate through workflow stages
- [ ] Add comments to application
- [ ] Create and assign tasks
- [ ] Upload files (test file upload)
- [ ] Schedule interview
- [ ] View analytics dashboard
- [ ] Check error logging dashboard
- [ ] Test filters and sorting
- [ ] Test search functionality

### Cross-Browser Testing
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari
- [ ] Mobile browsers

### Performance
- [ ] Page load time acceptable (< 3 seconds)
- [ ] No console errors
- [ ] Images/assets load properly
- [ ] Smooth navigation

## 📝 Ongoing Maintenance

### For Each Update
- [ ] Test changes locally
- [ ] Commit changes with clear message
- [ ] Push to main branch
- [ ] Wait for automatic deployment (2-3 minutes)
- [ ] Verify changes on live site
- [ ] Clear browser cache if needed (Ctrl+Shift+R)

### Weekly Checks
- [ ] Check error dashboard for issues
- [ ] Review analytics for usage patterns
- [ ] Check Actions tab for failed deployments
- [ ] Update dependencies if needed (`npm update`)

### Monthly Checks
- [ ] Review and update GitHub Actions versions
- [ ] Check for security updates (`npm audit`)
- [ ] Review and clean up old error logs
- [ ] Backup application data if needed

## 🐛 Troubleshooting Checklist

### Deployment Fails
- [ ] Check Actions tab for error details
- [ ] Verify `npm run build` works locally
- [ ] Check all dependencies are in `package.json`
- [ ] Verify Node version compatibility
- [ ] Check workflow file syntax

### Site Shows 404
- [ ] Wait 5-10 minutes for initial deployment
- [ ] Verify GitHub Pages is enabled
- [ ] Check URL matches pattern: `username.github.io/repo-name/`
- [ ] Clear browser cache
- [ ] Try incognito/private window
- [ ] Check Actions tab for successful deployment

### Routes Return 404 on Refresh
- [ ] Verify `.nojekyll` exists in `public/` folder
- [ ] Check `vite.config.ts` has correct base path
- [ ] Verify `App.tsx` uses basename
- [ ] Rebuild and redeploy

### Assets Not Loading
- [ ] Check `VITE_BASE_PATH` in workflow file
- [ ] Verify base path includes repository name
- [ ] Check browser console for 404 errors
- [ ] Rebuild with correct base path

### Changes Not Showing
- [ ] Hard refresh browser (Ctrl+Shift+R)
- [ ] Check Actions tab for successful deployment
- [ ] Wait 3-5 minutes for CDN propagation
- [ ] Verify commit was pushed to correct branch
- [ ] Clear browser cache completely

## 📚 Quick Reference

### Important URLs
- **Repository**: `https://github.com/<username>/<repo-name>`
- **Actions**: `https://github.com/<username>/<repo-name>/actions`
- **Settings**: `https://github.com/<username>/<repo-name>/settings/pages`
- **Live Site**: `https://<username>.github.io/<repo-name>/`

### Important Commands
```bash
# Build locally
npm run build

# Preview production build
npm run preview

# Verify deployment setup
./verify-deployment.sh

# Push changes
git add . && git commit -m "Update" && git push origin main
```

### Important Files
- `.github/workflows/deploy.yml` - Deployment configuration
- `vite.config.ts` - Build configuration
- `public/.nojekyll` - Jekyll bypass
- `DEPLOYMENT.md` - Full deployment guide

## ✨ Success Criteria

Your deployment is successful when:
- [ ] ✅ All pre-deployment checks passed
- [ ] ✅ GitHub Actions workflow completed successfully
- [ ] ✅ Site accessible at GitHub Pages URL
- [ ] ✅ All routes work correctly
- [ ] ✅ All features functional
- [ ] ✅ No console errors
- [ ] ✅ Performance acceptable

## 🎉 Next Steps After Successful Deployment

1. **Share Your Application**
   - Copy your GitHub Pages URL
   - Share with team members or stakeholders
   - Add URL to README.md

2. **Set Up Monitoring**
   - Bookmark error dashboard
   - Set up regular checks
   - Monitor analytics

3. **Document Custom Configuration**
   - Note any custom changes
   - Update README with specific instructions
   - Add notes for team members

4. **Plan Updates**
   - Set up development workflow
   - Plan feature releases
   - Document update process

---

## Need Help?

Refer to:
- **Quick Setup**: [GITHUB_PAGES_SETUP.md](./GITHUB_PAGES_SETUP.md)
- **Detailed Guide**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Technical Details**: [.github/DEPLOYMENT_SUMMARY.md](./.github/DEPLOYMENT_SUMMARY.md)
- **Error Logging**: [ERROR_LOGGING_GUIDE.md](./ERROR_LOGGING_GUIDE.md)

---

**🚀 Ready to deploy? Start with the Pre-Deployment Checklist above!**
