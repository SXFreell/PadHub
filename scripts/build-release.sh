#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUTPUT_DIR="${ROOT_DIR}/dist/release"
AGENT_BINARY_NAME="padhub-agent"

rm -rf "${OUTPUT_DIR}"
mkdir -p "${OUTPUT_DIR}"

pnpm --dir "${ROOT_DIR}/packages/protocol" build
pnpm --dir "${ROOT_DIR}/apps/admin-ui" build
cargo build --release --manifest-path "${ROOT_DIR}/apps/agent/Cargo.toml"

cp "${ROOT_DIR}/apps/agent/target/release/${AGENT_BINARY_NAME}" "${OUTPUT_DIR}/${AGENT_BINARY_NAME}"

cat > "${OUTPUT_DIR}/README.txt" <<'EOF'
PadHub Release Bundle

Contents
- padhub-agent: Rust agent executable

Suggested usage
1. Run ./padhub-agent on the target desktop machine.
2. Open the local admin page exposed by the agent to configure layouts, actions and paired tablets.
3. Build the Android client separately from apps/tablet-native.

Notes
- The admin UI is embedded into the agent binary at build time and served by the agent at runtime.
- The Android React Native client is not bundled into this desktop release directory.
- Build and package the Android app from apps/tablet-native when you need an APK or device install.
EOF

printf 'Release bundle created at %s\n' "${OUTPUT_DIR}"
