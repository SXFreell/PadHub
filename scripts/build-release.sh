#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT_DIR="${ROOT_DIR}/dist/release"
AGENT_BINARY_NAME="padhub-agent"

rm -rf "${OUTPUT_DIR}"
mkdir -p "${OUTPUT_DIR}/admin-ui" "${OUTPUT_DIR}/tablet"

pnpm --dir "${ROOT_DIR}/packages/protocol" build
pnpm --dir "${ROOT_DIR}/apps/admin-ui" build
pnpm --dir "${ROOT_DIR}/apps/tablet" build
cargo build --release --manifest-path "${ROOT_DIR}/apps/agent/Cargo.toml"

cp "${ROOT_DIR}/apps/agent/target/release/${AGENT_BINARY_NAME}" "${OUTPUT_DIR}/${AGENT_BINARY_NAME}"
cp -R "${ROOT_DIR}/apps/admin-ui/dist/." "${OUTPUT_DIR}/admin-ui/"
cp -R "${ROOT_DIR}/apps/tablet/dist/." "${OUTPUT_DIR}/tablet/"

cat > "${OUTPUT_DIR}/README.txt" <<'EOF'
PadHub Release Bundle

Contents
- padhub-agent: Rust agent executable
- admin-ui/: local admin web assets
- tablet/: tablet web assets

Suggested usage
1. Run ./padhub-agent on the target desktop machine.
2. Serve admin-ui/ and tablet/ with any static file server, or embed them in a later packaging step.

This bundle is a packaging baseline, not a final installer.
EOF

printf 'Release bundle created at %s\n' "${OUTPUT_DIR}"
