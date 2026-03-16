#!/bin/bash
set -e

echo "=== Post-merge setup ==="

echo "Installing dependencies..."
npm install --no-fund --no-audit < /dev/null

echo "Loading lesson content into database..."
npx tsx scripts/init-database.ts < /dev/null

echo "=== Post-merge setup complete ==="
