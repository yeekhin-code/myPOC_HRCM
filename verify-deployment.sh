#!/bin/bash

# Deployment Configuration Verification Script
# Checks that all necessary files and configurations are in place

echo "🔍 Verifying GitHub Pages Deployment Configuration..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0
WARNING=0

# Check function
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $2"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $2 - File not found: $1"
        ((FAILED++))
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $2"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $2 - Directory not found: $1"
        ((FAILED++))
    fi
}

check_content() {
    if grep -q "$2" "$1" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} $3"
        ((PASSED++))
    else
        echo -e "${YELLOW}⚠${NC} $3 - Pattern not found in $1"
        ((WARNING++))
    fi
}

echo "📁 Checking Required Files..."
echo "─────────────────────────────────"
check_file ".github/workflows/deploy.yml" "GitHub Actions workflow file"
check_file "public/.nojekyll" "Jekyll bypass file"
check_file "vite.config.ts" "Vite configuration"
check_file "package.json" "Package configuration"
check_file "README.md" "README documentation"
check_file "DEPLOYMENT.md" "Deployment guide"

echo ""
echo "📋 Checking Workflow Configuration..."
echo "─────────────────────────────────"
check_content ".github/workflows/deploy.yml" "VITE_BASE_PATH" "VITE_BASE_PATH environment variable"
check_content ".github/workflows/deploy.yml" "github.event.repository.name" "Dynamic repository name"
check_content ".github/workflows/deploy.yml" "npm run build" "Build command"
check_content ".github/workflows/deploy.yml" "actions/deploy-pages@v4" "Deploy action"

echo ""
echo "⚙️  Checking Vite Configuration..."
echo "─────────────────────────────────"
check_content "vite.config.ts" "process.env.VITE_BASE_PATH" "Base path configuration"
check_content "vite.config.ts" "base:" "Base property"

echo ""
echo "🎯 Checking React Router Configuration..."
echo "─────────────────────────────────"
check_content "src/App.tsx" "basename" "React Router basename"
check_content "src/App.tsx" "import.meta.env.VITE_BASE_PATH" "Environment variable usage"

echo ""
echo "🗂️  Checking Project Structure..."
echo "─────────────────────────────────"
check_dir "src" "Source directory"
check_dir "src/components" "Components directory"
check_dir "src/context" "Context directory"
check_dir "public" "Public directory"

echo ""
echo "📦 Checking Dependencies..."
echo "─────────────────────────────────"

if command -v npm &> /dev/null; then
    echo -e "${GREEN}✓${NC} npm is installed"
    ((PASSED++))

    if [ -f "package-lock.json" ]; then
        echo -e "${GREEN}✓${NC} package-lock.json exists"
        ((PASSED++))
    else
        echo -e "${YELLOW}⚠${NC} package-lock.json not found (run 'npm install')"
        ((WARNING++))
    fi

    if [ -d "node_modules" ]; then
        echo -e "${GREEN}✓${NC} node_modules exists"
        ((PASSED++))
    else
        echo -e "${YELLOW}⚠${NC} node_modules not found (run 'npm install')"
        ((WARNING++))
    fi
else
    echo -e "${RED}✗${NC} npm not found"
    ((FAILED++))
fi

echo ""
echo "🧪 Testing Build..."
echo "─────────────────────────────────"

if [ -d "node_modules" ]; then
    echo "Running build test..."
    if VITE_BASE_PATH=/test/ npm run build > /tmp/build-test.log 2>&1; then
        echo -e "${GREEN}✓${NC} Build test successful"
        ((PASSED++))

        if [ -d "dist" ]; then
            echo -e "${GREEN}✓${NC} dist folder created"
            ((PASSED++))

            if [ -f "dist/index.html" ]; then
                echo -e "${GREEN}✓${NC} index.html generated"
                ((PASSED++))
            else
                echo -e "${RED}✗${NC} index.html not found in dist"
                ((FAILED++))
            fi
        else
            echo -e "${RED}✗${NC} dist folder not created"
            ((FAILED++))
        fi
    else
        echo -e "${RED}✗${NC} Build test failed (check /tmp/build-test.log)"
        ((FAILED++))
    fi
else
    echo -e "${YELLOW}⚠${NC} Skipping build test (run 'npm install' first)"
    ((WARNING++))
fi

echo ""
echo "📊 Summary"
echo "═══════════════════════════════════"
echo -e "${GREEN}Passed:${NC}   $PASSED"
echo -e "${YELLOW}Warnings:${NC} $WARNING"
echo -e "${RED}Failed:${NC}   $FAILED"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✨ All critical checks passed!${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Push code to GitHub:"
    echo "   git add ."
    echo "   git commit -m 'Setup deployment'"
    echo "   git push origin main"
    echo ""
    echo "2. Enable GitHub Pages:"
    echo "   Settings → Pages → Source: GitHub Actions"
    echo ""
    echo "3. Your site will be live at:"
    echo "   https://YOUR-USERNAME.github.io/YOUR-REPO-NAME/"
    exit 0
else
    echo -e "${RED}❌ Some checks failed. Please fix the issues above.${NC}"
    exit 1
fi
