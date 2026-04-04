# PadHub

PadHub 是一个基于局域网通信的跨端桌面控制系统，目标是把闲置平板改造成电脑的智能控制中心。

当前仓库提供一套 MVP 骨架：
- `apps/agent`：使用 Rust 编写的本地 Agent，负责配置、发现、配对、传输与平台能力契约。
- `apps/admin-ui`：运行在电脑本地的 Web 配置页，用于查看概览、同步固定面板布局与管理后续配置入口。
- `apps/tablet-native`：React Native Android 平板端，当前已具备发现、两步配对、会话保持与固定四卡片控制面板。
- `apps/tablet`：旧的 Web 原型平板端，仅保留作参考，不再作为最终交付目标。
- `packages/protocol`：共享协议定义与测试。

## MVP 能力范围

目前已经打通的能力包括：
- 同一仓库下的 Agent、配置页、平板端与共享协议分层结构。
- Android 平板端设备发现、首次配对与会话状态流。
- 固定四区块控制面板：`volume`、`media`、`apps`、`shortcuts`。
- 本地配置页到 Agent 配置更新的最小接线。
- Windows 能力契约：`set_volume`、`adjust_volume`、`toggle_mute`、`media_control`、`launch_app`、`run_shortcut`。
- 仓库级验证命令 `pnpm verify:desktop-mobile`。

## 当前目录结构

```text
.
├── apps
│   ├── admin-ui
│   ├── agent
│   ├── tablet-native
│   └── tablet
├── packages
│   └── protocol
└── docs
```

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

Rust 侧需要可用的 Rust 工具链与本地构建环境。

### 2. 运行仓库级验证

```bash
pnpm verify:desktop-mobile
```

该命令会依次执行：

```bash
pnpm --dir packages/protocol test
pnpm --dir apps/admin-ui test
pnpm --dir apps/tablet-native test
cargo test --manifest-path apps/agent/Cargo.toml
```

### 3. 单独验证各子项目

```bash
pnpm --dir packages/protocol test
pnpm --dir apps/admin-ui test
pnpm --dir apps/tablet-native test
cargo test --manifest-path apps/agent/Cargo.toml
```

### 4. 构建发布目录

```bash
pnpm build:release
```

构建完成后会生成：

```text
dist/release
├── padhub-agent(.exe)
└── README.txt
```

其中：
- `padhub-agent(.exe)` 是 Rust Agent 的 release 可执行文件，Windows 下会输出 `padhub-agent.exe`。
- 本地配置页会在构建阶段内嵌进 `padhub-agent`，运行时由 Agent 直接托管。
- Android 客户端需要在 `apps/tablet-native` 中单独构建与打包。
- 当前产物是桌面端可分发目录，不是完整安装器。

## 各端现状

### Agent（Rust）

- 提供本地配置模型、配对与传输骨架。
- 提供本地管理相关能力与固定面板区块校验。
- 已补齐平台能力契约测试，但尚未真正接通系统级音量、媒体控制、应用启动与快捷操作执行。

### Admin UI（本地 Web 配置页）

- 已具备多页面导航骨架。
- 布局页可同步固定四区块布局。
- 动作页可展示当前固定区块配置。
- 当前仍是最小可验证界面，未提供拖拽布局、动作编辑、设备授权管理等完整配置体验。

### Tablet（平板端）

- `apps/tablet-native` 已具备设备发现、两步配对、会话状态流。
- 已具备固定四卡片控制面板：
  - 音量
  - 媒体控制
  - 应用启动
  - 快捷操作
- 当前仍是最小可验证客户端，动作执行链路以本地 mock 数据为主，等待接入真实 Agent 接口。

## Android 客户端构建说明

当前 Android 客户端位于 `apps/tablet-native`，采用 React Native / Expo 风格工程组织。

本地验证：

```bash
pnpm verify:desktop-mobile
pnpm --dir apps/tablet-native test
pnpm --dir apps/tablet-native lint
```

开发调试：

```bash
pnpm --dir apps/tablet-native start
```

说明：
- `pnpm verify:desktop-mobile` 是仓库级主链路验证。
- 该命令会启动 React Native 开发入口，后续可接 Android 模拟器或真机。
- 生成 APK/安装包需要在 `apps/tablet-native` 基础上继续补齐 Android 打包流程。

## 设计约束

这个 MVP 明确采用固定面板结构，而不是自由布局：
- 固定区块顺序必须为 `volume`、`media`、`apps`、`shortcuts`。
- Admin UI 与 Agent 都会校验这个固定结构。
- 平台能力当前先收敛到 Windows，避免过早进入多平台执行分叉实现。

## 后续建议

下一阶段建议优先补齐以下内容：
- 将平台能力契约接到真实系统调用。
- 完成 WebSocket / 局域网发现的真实联调，而不是仅停留在骨架与测试层。
- 增加已配对设备记忆、自动重连与权限确认流程。
- 补充安装、启动与发布文档。
- 为 Admin UI 和 Tablet 增加更完整的交互与视觉设计。

## 说明

当前仓库以验证主链路和边界约束为主，不代表所有用户可见能力都已达到可发布状态。如果你要继续把它推进成可用产品，建议先补平台执行链路，再做跨端联调和安装分发喵。
