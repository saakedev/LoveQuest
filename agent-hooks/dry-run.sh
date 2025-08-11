#!/bin/bash
# Dry-Run Hook - Validate changes before applying
# Triggers: Before commit/push operations

set -e

echo "🧪 Dry-run: Validating changes before commit"

# Check TypeScript compilation
echo "🔍 Checking TypeScript compilation..."
if ! npx tsc --noEmit; then
    echo "❌ TypeScript compilation failed - aborting"
    exit 1
fi
echo "✅ TypeScript compilation passed"

# Check for linting errors (if eslint is available)
if command -v npx >/dev/null && [ -f ".eslintrc.js" ] || [ -f ".eslintrc.json" ]; then
    echo "🔍 Running ESLint..."
    if ! npx eslint src/ --ext .ts,.tsx --max-warnings 0; then
        echo "⚠️  ESLint warnings/errors detected - review recommended"
        # Don't fail on linting errors, just warn
    else
        echo "✅ ESLint passed"
    fi
fi

# Check for common issues
echo "🔍 Checking for common issues..."

# Check for console.log statements in production code
if grep -r "console\.log" src/ --include="*.ts" --include="*.tsx" | grep -v "logger\." | grep -v "// DEBUG" > /dev/null; then
    echo "⚠️  Found console.log statements in production code:"
    grep -r "console\.log" src/ --include="*.ts" --include="*.tsx" | grep -v "logger\." | grep -v "// DEBUG" | head -5
    echo "Consider using the logger utility instead"
fi

# Check for TODO/FIXME comments
TODO_COUNT=$(grep -r "TODO\|FIXME" src/ --include="*.ts" --include="*.tsx" | wc -l || echo "0")
if [ "$TODO_COUNT" -gt 0 ]; then
    echo "📝 Found $TODO_COUNT TODO/FIXME comments"
fi

# Check for hardcoded URLs or sensitive data patterns
if grep -r "http://localhost\|https://localhost" src/ --include="*.ts" --include="*.tsx" > /dev/null; then
    echo "⚠️  Found hardcoded localhost URLs - ensure these are configurable"
fi

# Validate quest structure if quest files were modified
if git diff --cached --name-only | grep -E "(quest|Quest)" > /dev/null; then
    echo "🎯 Quest-related files modified - validating structure..."
    
    # Check that quest generator is properly imported
    if ! grep -r "generatePersonalizedQuest" src/store/questStore.ts > /dev/null; then
        echo "⚠️  Quest store may be missing quest generator integration"
    fi
    
    echo "✅ Quest structure validation completed"
fi

# Check bundle size (approximate)
if [ -d "dist/" ]; then
    BUNDLE_SIZE=$(du -sh dist/ 2>/dev/null | cut -f1 || echo "unknown")
    echo "📦 Estimated bundle size: $BUNDLE_SIZE"
fi

echo "✅ Dry-run validation completed successfully"
echo "🚀 Ready for commit/deployment"