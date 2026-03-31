#!/usr/bin/env bash
set -euo pipefail

# Long-running session bootstrap for this repository.

if [ ! -d "node_modules" ]; then
  echo "[init] Installing dependencies..."
  npm install
else
  echo "[init] Dependencies already installed."
fi

echo "[init] Running typecheck..."
npm run typecheck

echo "[init] Running unit tests..."
npm run test

echo "[init] Building production bundle..."
npm run build

echo "[init] Bootstrap complete."
