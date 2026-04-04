import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const outputDir = path.join(rootDir, "dist", "release");
const agentBinaryName = process.platform === "win32" ? "padhub-agent.exe" : "padhub-agent";
const agentBinaryPath = path.join(
  rootDir,
  "apps",
  "agent",
  "target",
  "release",
  agentBinaryName
);

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });

runCommand("pnpm", ["--dir", path.join(rootDir, "packages", "protocol"), "build"]);
runCommand("pnpm", ["--dir", path.join(rootDir, "apps", "admin-ui"), "build"]);
runCommand("cargo", [
  "build",
  "--release",
  "--manifest-path",
  path.join(rootDir, "apps", "agent", "Cargo.toml")
]);

if (!existsSync(agentBinaryPath)) {
  throw new Error(`Missing agent binary: ${agentBinaryPath}`);
}

cpSync(agentBinaryPath, path.join(outputDir, agentBinaryName));

writeFileSync(
  path.join(outputDir, "README.txt"),
  `PadHub Release Bundle

Contents
- ${agentBinaryName}: Rust agent executable

Suggested usage
1. Run ./${agentBinaryName} on the target desktop machine.
2. Open the local admin page exposed by the agent to configure layouts, actions and paired tablets.
3. Build the Android client separately from apps/tablet-native.

Notes
- The admin UI is embedded into the agent binary at build time and served by the agent at runtime.
- The Android React Native client is not bundled into this desktop release directory.
- Build and package the Android app from apps/tablet-native when you need an APK or device install.
`,
  "utf8"
);

console.log(`Release bundle created at ${outputDir}`);

function runCommand(command, args) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    stdio: "inherit",
    shell: process.platform === "win32"
  });

  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with exit code ${result.status ?? "unknown"}`);
  }
}
