#!/bin/bash
# Rollback Hook - Restore from snapshot if needed
# Triggers: Manual or on repeated failures

set -e

SNAPSHOT_DIR=$1
if [ -z "$SNAPSHOT_DIR" ]; then
    echo "Usage: rollback.sh <snapshot-directory>"
    echo ""
    echo "Available snapshots:"
    ls -la .agent-snapshots/ 2>/dev/null | tail -n +2 | head -10 || echo "No snapshots found"
    exit 1
fi

FULL_SNAPSHOT_PATH=".agent-snapshots/$SNAPSHOT_DIR"

if [ ! -d "$FULL_SNAPSHOT_PATH" ]; then
    echo "❌ Snapshot directory not found: $FULL_SNAPSHOT_PATH"
    echo ""
    echo "Available snapshots:"
    ls -la .agent-snapshots/ 2>/dev/null | tail -n +2 | head -10 || echo "No snapshots found"
    exit 1
fi

echo "🔄 Rolling back to snapshot: $SNAPSHOT_DIR"

# Read snapshot metadata if available
if [ -f "$FULL_SNAPSHOT_PATH/metadata.json" ]; then
    echo "📋 Snapshot metadata:"
    cat "$FULL_SNAPSHOT_PATH/metadata.json" | grep -E "(timestamp|git_commit|files_count)" || true
fi

# Confirm rollback
echo ""
read -p "⚠️  This will overwrite current files. Continue? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Rollback cancelled"
    exit 1
fi

# Create backup of current state before rollback
BACKUP_DIR=".agent-snapshots/pre-rollback-$(date +%Y%m%d-%H%M%S)"
echo "💾 Creating backup of current state: $BACKUP_DIR"
mkdir -p "$BACKUP_DIR"

if [ -d "src/" ]; then
    cp -r src/ "$BACKUP_DIR/"
fi
if [ -d "docs/" ]; then
    cp -r docs/ "$BACKUP_DIR/"
fi
if [ -d "PROMPTS/" ]; then
    cp -r PROMPTS/ "$BACKUP_DIR/"
fi

# Perform rollback
echo "🔄 Restoring files from snapshot..."

if [ -d "$FULL_SNAPSHOT_PATH/src/" ]; then
    rm -rf src/
    cp -r "$FULL_SNAPSHOT_PATH/src/" ./
    echo "✅ Restored src/ directory"
fi

if [ -d "$FULL_SNAPSHOT_PATH/docs/" ]; then
    rm -rf docs/
    cp -r "$FULL_SNAPSHOT_PATH/docs/" ./
    echo "✅ Restored docs/ directory"
fi

if [ -d "$FULL_SNAPSHOT_PATH/PROMPTS/" ]; then
    rm -rf PROMPTS/
    cp -r "$FULL_SNAPSHOT_PATH/PROMPTS/" ./
    echo "✅ Restored PROMPTS/ directory"
fi

# Restore individual files
for file in package.json tsconfig.json tailwind.config.js; do
    if [ -f "$FULL_SNAPSHOT_PATH/$file" ]; then
        cp "$FULL_SNAPSHOT_PATH/$file" ./
        echo "✅ Restored $file"
    fi
done

# Verify rollback
echo "🔍 Verifying rollback..."
if npx tsc --noEmit; then
    echo "✅ TypeScript compilation successful after rollback"
else
    echo "❌ TypeScript compilation failed after rollback"
    echo "💾 Current state backed up to: $BACKUP_DIR"
    exit 1
fi

# Log rollback
echo "📝 Rollback completed successfully"
echo "   From snapshot: $SNAPSHOT_DIR"
echo "   Backup created: $BACKUP_DIR"
echo "   Timestamp: $(date)"

# Update status file
if [ -f "LAUNCH/FINAL_LAUNCH_STATUS.md" ]; then
    echo "" >> LAUNCH/FINAL_LAUNCH_STATUS.md
    echo "## ROLLBACK - $(date)" >> LAUNCH/FINAL_LAUNCH_STATUS.md
    echo "Rolled back from snapshot: $SNAPSHOT_DIR" >> LAUNCH/FINAL_LAUNCH_STATUS.md
    echo "Backup created: $BACKUP_DIR" >> LAUNCH/FINAL_LAUNCH_STATUS.md
fi

echo "🎉 Rollback completed successfully!"