#!/bin/bash
# Post-Commit Hook - Run tests after successful commit
# Triggers: After git commit

set -e

COMMIT_HASH=$(git rev-parse HEAD)
echo "🎉 Post-commit: Running validation for commit $COMMIT_HASH"

# Run unit tests if available
if [ -f "package.json" ] && grep -q "test" package.json; then
    echo "🧪 Running unit tests..."
    
    # Check if we have test files
    if find src/ -name "*.test.ts" -o -name "*.test.tsx" | head -1 | read; then
        if npm run test:unit 2>/dev/null || npm test 2>/dev/null; then
            echo "✅ Unit tests passed"
        else
            echo "⚠️  Unit tests failed - consider rollback"
            echo "📝 Commit: $COMMIT_HASH"
            # Don't exit 1 here as commit is already done
        fi
    else
        echo "📝 No unit tests found - skipping"
    fi
else
    echo "📝 No test script found - skipping unit tests"
fi

# Validate quest system if quest files were modified
MODIFIED_FILES=$(git diff-tree --no-commit-id --name-only -r HEAD)
if echo "$MODIFIED_FILES" | grep -E "(quest|Quest)" > /dev/null; then
    echo "🎯 Quest system files modified - running integration check..."
    
    # Check that quest store can be imported without errors
    if node -e "
        try {
            require('./src/store/questStore.ts');
            console.log('✅ Quest store imports successfully');
        } catch (e) {
            console.log('❌ Quest store import failed:', e.message);
            process.exit(1);
        }
    " 2>/dev/null; then
        echo "✅ Quest system integration check passed"
    else
        echo "⚠️  Quest system integration check failed"
    fi
fi

# Log commit info
echo "📊 Commit Summary:"
echo "   Hash: $COMMIT_HASH"
echo "   Files modified: $(echo "$MODIFIED_FILES" | wc -l)"
echo "   Timestamp: $(date)"

# Update deployment status
if [ -f "LAUNCH/FINAL_LAUNCH_STATUS.md" ]; then
    echo "" >> LAUNCH/FINAL_LAUNCH_STATUS.md
    echo "## Commit $COMMIT_HASH - $(date)" >> LAUNCH/FINAL_LAUNCH_STATUS.md
    echo "Files modified: $(echo "$MODIFIED_FILES" | wc -l)" >> LAUNCH/FINAL_LAUNCH_STATUS.md
    echo "Status: Post-commit validation completed" >> LAUNCH/FINAL_LAUNCH_STATUS.md
fi

echo "✅ Post-commit validation completed"