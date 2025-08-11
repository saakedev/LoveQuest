#!/bin/bash
# Pre-Check Hook - Create snapshot before autonomous changes
# Triggers: Before any file modification

set -e

TIMESTAMP=$(date +%Y%m%d-%H%M%S)
SNAPSHOT_DIR=".agent-snapshots/$TIMESTAMP"

echo "🔍 Pre-check: Creating snapshot at $TIMESTAMP"

# Create snapshot directory
mkdir -p "$SNAPSHOT_DIR"

# Snapshot critical directories
if [ -d "src/" ]; then
    cp -r src/ "$SNAPSHOT_DIR/"
    echo "✅ Snapshotted src/ directory"
fi

if [ -d "docs/" ]; then
    cp -r docs/ "$SNAPSHOT_DIR/"
    echo "✅ Snapshotted docs/ directory"
fi

if [ -d "PROMPTS/" ]; then
    cp -r PROMPTS/ "$SNAPSHOT_DIR/"
    echo "✅ Snapshotted PROMPTS/ directory"
fi

# Snapshot package files
for file in package.json tsconfig.json tailwind.config.js; do
    if [ -f "$file" ]; then
        cp "$file" "$SNAPSHOT_DIR/"
        echo "✅ Snapshotted $file"
    fi
done

# Create metadata file
cat > "$SNAPSHOT_DIR/metadata.json" << EOF
{
  "timestamp": "$TIMESTAMP",
  "git_commit": "$(git rev-parse HEAD 2>/dev/null || echo 'unknown')",
  "git_branch": "$(git branch --show-current 2>/dev/null || echo 'unknown')",
  "agent_session": "${AGENT_SESSION_ID:-unknown}",
  "operation": "${AGENT_OPERATION:-unknown}",
  "files_count": $(find "$SNAPSHOT_DIR" -type f | wc -l)
}
EOF

echo "📸 Snapshot created: $SNAPSHOT_DIR"
echo "📊 Files snapshotted: $(find "$SNAPSHOT_DIR" -type f | wc -l)"

# Clean up old snapshots (keep last 10)
cd .agent-snapshots 2>/dev/null || exit 0
ls -t | tail -n +11 | xargs rm -rf 2>/dev/null || true
cd - > /dev/null

# Check owner approval requirements
if [ "$REQUIRE_OWNER_APPROVAL" = "true" ]; then
    echo "⚠️  Owner approval required for this operation"
    echo "📋 Operation: ${AGENT_OPERATION:-unknown}"
    echo "🔒 Waiting for owner confirmation..."
    
    # Wait for owner approval (simulated)
    read -p "🤔 Owner, do you approve this operation? (y/N): " approval
    
    if [[ $approval =~ ^[Yy]$ ]]; then
        echo "✅ Owner approval granted"
    else
        echo "❌ Owner approval denied - operation cancelled"
        exit 1
    fi
fi

echo "✅ Pre-check completed successfully"