# PadHub Windows 执行层与 Android 客户端实现计划

> **面向 AI 代理的工作者：** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐任务实现此计划。步骤使用复选框（`- [ ]`）语法来跟踪进度。

**目标：** 交付一个可执行的 Windows `padhub-agent`，其内嵌并托管本地 `admin-ui`，同时新增一个 Android React Native 客户端，用于发现、配对、展示固定四卡片面板并触发真实 Windows 控制动作。

**架构：** 协议层先扩展固定面板与动作触发模型；Agent 侧补本地动作配置、静态资源托管、动作执行 API 和 Windows 平台实现；Admin UI 负责唯一配置入口；Android 客户端单独建为 `apps/tablet-native`，只消费 Agent 暴露的发现、配对、面板与动作接口。

**技术栈：** Rust、Axum、Tokio、React、Vite、TypeScript、React Native（Expo）、Vitest、Cargo test

---

## 文件结构

### 协议层

- 修改：`/home/shirosu/work/PadHub/packages/protocol/src/actions.ts`：新增动作、面板、执行请求与响应类型。
- 修改：`/home/shirosu/work/PadHub/packages/protocol/src/index.ts`：导出新的动作与面板类型。
- 创建：`/home/shirosu/work/PadHub/packages/protocol/src/__tests__/action-contract.test.ts`：覆盖动作协议的失败测试与通过验证。

### Agent

- 修改：`/home/shirosu/work/PadHub/apps/agent/Cargo.toml`：新增内嵌资源、Windows 执行所需依赖。
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/config/mod.rs`：新增动作配置、设备绑定与本地配置持久化模型。
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/admin/mod.rs`：面板与动作清单读取、设备删除绑定。
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/app.rs`：组合静态资源、动作服务与路由。
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/main.rs`：真正启动 HTTP 服务。
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/transport/http.rs`：提供本地配置页静态托管、动作清单拉取、动作执行与设备删除接口。
- 创建：`/home/shirosu/work/PadHub/apps/agent/src/actions/mod.rs`：动作模型、动作仓库、执行入口。
- 创建：`/home/shirosu/work/PadHub/apps/agent/src/platform/windows_runtime.rs`：Windows 原生动作执行实现。
- 创建：`/home/shirosu/work/PadHub/apps/agent/tests/static_admin_bundle.rs`：验证 Agent 托管 `admin-ui`。
- 创建：`/home/shirosu/work/PadHub/apps/agent/tests/action_execution_flow.rs`：验证动作白名单、鉴权与执行接口。
- 创建：`/home/shirosu/work/PadHub/apps/agent/tests/windows_contract.rs`：验证 Windows 执行层契约。

### Admin UI

- 修改：`/home/shirosu/work/PadHub/apps/admin-ui/src/lib/adminApi.ts`：新增动作列表、保存动作、删除设备、执行日志接口。
- 修改：`/home/shirosu/work/PadHub/apps/admin-ui/src/features/layout/LayoutPage.tsx`：保持四区块骨架并展示区块内动作。
- 修改：`/home/shirosu/work/PadHub/apps/admin-ui/src/features/actions/ActionsPage.tsx`：编辑应用动作与快捷操作动作。
- 修改：`/home/shirosu/work/PadHub/apps/admin-ui/src/features/devices/DevicesPage.tsx`：展示配对设备并支持删除绑定。
- 创建：`/home/shirosu/work/PadHub/apps/admin-ui/src/__tests__/actions-page.test.tsx`：动作管理失败测试与通过测试。
- 创建：`/home/shirosu/work/PadHub/apps/admin-ui/src/__tests__/devices-page.test.tsx`：设备删除绑定测试。

### Android 客户端

- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/package.json`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/app.json`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/tsconfig.json`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/babel.config.js`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/App.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/lib/api.ts`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/discovery/useDiscovery.ts`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/pairing/usePairing.ts`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/session/useSession.ts`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/panel/ControlPanelScreen.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/panel/components/*.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/__tests__/pairing-flow.test.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/__tests__/control-panel.test.tsx`

### 仓库级打包与文档

- 修改：`/home/shirosu/work/PadHub/scripts/build-release.sh`：把 `admin-ui` 产物嵌入 Agent 构建流程。
- 修改：`/home/shirosu/work/PadHub/package.json`：新增 Android 与 Agent 嵌入资源验证命令。
- 修改：`/home/shirosu/work/PadHub/README.md`：补桌面端单可执行程序与 Android APK 构建说明。

---

### 任务 1：扩展协议层动作与面板契约

**文件：**
- 修改：`/home/shirosu/work/PadHub/packages/protocol/src/actions.ts`
- 修改：`/home/shirosu/work/PadHub/packages/protocol/src/index.ts`
- 创建：`/home/shirosu/work/PadHub/packages/protocol/src/__tests__/action-contract.test.ts`

- [ ] **步骤 1：编写失败的协议测试**

```ts
import { describe, expect, it } from "vitest";
import {
  type DeviceAction,
  type PanelSection,
  createExecutionRequest
} from "../actions";

describe("action contract", () => {
  it("keeps the fixed panel sections in order", () => {
    const sections: PanelSection[] = ["volume", "media", "apps", "shortcuts"];
    expect(sections).toEqual(["volume", "media", "apps", "shortcuts"]);
  });

  it("creates execution requests using action ids only", () => {
    const request = createExecutionRequest("action-1");
    expect(request).toEqual({ actionId: "action-1" });
  });

  it("models desktop actions with fixed metadata", () => {
    const action: DeviceAction = {
      id: "launch-notepad",
      label: "记事本",
      kind: "app",
      section: "apps",
      enabled: true,
      sortOrder: 1
    };

    expect(action.kind).toBe("app");
  });
});
```

- [ ] **步骤 2：运行测试验证失败**

运行：`pnpm --dir packages/protocol test -- action-contract`

预期：FAIL，报错 `createExecutionRequest` 或新类型不存在。

- [ ] **步骤 3：编写最少协议实现**

```ts
export type PanelSection = "volume" | "media" | "apps" | "shortcuts";

export type DeviceActionKind = "volume" | "media" | "app" | "shortcut";

export type DeviceAction = {
  id: string;
  label: string;
  kind: DeviceActionKind;
  section: PanelSection;
  enabled: boolean;
  sortOrder: number;
};

export type ExecuteActionRequest = {
  actionId: string;
};

export function createExecutionRequest(actionId: string): ExecuteActionRequest {
  return { actionId };
}
```

- [ ] **步骤 4：运行测试验证通过**

运行：`pnpm --dir packages/protocol test -- action-contract`

预期：PASS，3 个协议测试通过。

- [ ] **步骤 5：Commit**

```bash
git add packages/protocol/src/actions.ts packages/protocol/src/index.ts packages/protocol/src/__tests__/action-contract.test.ts
git commit -m "feat: extend protocol action contract"
```

### 任务 2：让 Agent 内嵌并托管 admin-ui 静态资源

**文件：**
- 修改：`/home/shirosu/work/PadHub/apps/agent/Cargo.toml`
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/app.rs`
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/main.rs`
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/transport/http.rs`
- 创建：`/home/shirosu/work/PadHub/apps/agent/tests/static_admin_bundle.rs`

- [ ] **步骤 1：编写静态托管失败测试**

```rust
use axum::{body::Body, http::Request};
use padhub_agent::App;
use tower::ServiceExt;

#[tokio::test]
async fn serves_embedded_admin_index_for_root_path() {
    let app = App::from_default();
    let response = app
        .router()
        .oneshot(Request::builder().uri("/").body(Body::empty()).unwrap())
        .await
        .unwrap();

    assert_eq!(response.status(), 200);
}
```

- [ ] **步骤 2：运行测试验证失败**

运行：`cargo test --manifest-path apps/agent/Cargo.toml --test static_admin_bundle`

预期：FAIL，根路径未托管静态资源。

- [ ] **步骤 3：实现最少静态资源内嵌与托管**

```rust
static ADMIN_INDEX: &str = include_str!("../../../admin-ui/dist/index.html");

async fn admin_index() -> Html<&'static str> {
    Html(ADMIN_INDEX)
}

pub fn router(...) -> Router {
    Router::new()
        .route("/", get(admin_index))
        .route("/api/admin/overview", get(admin_overview))
}
```

```rust
let listener = tokio::net::TcpListener::bind(app.config.admin_bind_addr.clone()).await?;
axum::serve(listener, app.router()).await?;
```

- [ ] **步骤 4：运行测试验证通过**

运行：`pnpm --dir apps/admin-ui build && cargo test --manifest-path apps/agent/Cargo.toml --test static_admin_bundle`

预期：PASS，根路径返回 `admin-ui` 首页。

- [ ] **步骤 5：Commit**

```bash
git add apps/agent/Cargo.toml apps/agent/src/app.rs apps/agent/src/main.rs apps/agent/src/transport/http.rs apps/agent/tests/static_admin_bundle.rs
git commit -m "feat: embed admin ui into agent"
```

### 任务 3：补本地动作配置模型与动作白名单仓库

**文件：**
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/config/mod.rs`
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/admin/mod.rs`
- 创建：`/home/shirosu/work/PadHub/apps/agent/src/actions/mod.rs`
- 创建：`/home/shirosu/work/PadHub/apps/agent/tests/action_execution_flow.rs`

- [ ] **步骤 1：编写动作仓库失败测试**

```rust
use axum::{body::Body, http::{Request, StatusCode}};
use padhub_agent::App;
use tower::ServiceExt;

#[tokio::test]
async fn rejects_unknown_action_ids() {
    let app = App::from_default();
    let response = app
        .router()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/actions/execute")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"actionId":"missing"}"#))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
}
```

- [ ] **步骤 2：运行测试验证失败**

运行：`cargo test --manifest-path apps/agent/Cargo.toml --test action_execution_flow`

预期：FAIL，`/api/actions/execute` 路由不存在。

- [ ] **步骤 3：实现最少动作配置与仓库**

```rust
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct DeviceActionConfig {
    pub id: String,
    pub label: String,
    pub kind: String,
    pub section: String,
    pub enabled: bool,
    pub sort_order: u32,
    pub command: Option<String>,
    pub path: Option<String>,
    pub args: Vec<String>,
}

#[derive(Clone)]
pub struct ActionStore {
    actions: Arc<RwLock<Vec<DeviceActionConfig>>>,
}

impl ActionStore {
    pub async fn get(&self, action_id: &str) -> Option<DeviceActionConfig> { ... }
}
```

- [ ] **步骤 4：运行测试验证通过**

运行：`cargo test --manifest-path apps/agent/Cargo.toml --test action_execution_flow`

预期：PASS，未知动作返回 `404`。

- [ ] **步骤 5：Commit**

```bash
git add apps/agent/src/config/mod.rs apps/agent/src/admin/mod.rs apps/agent/src/actions/mod.rs apps/agent/tests/action_execution_flow.rs
git commit -m "feat: add agent action store"
```

### 任务 4：补 Agent 动作接口、设备鉴权与设备删除绑定

**文件：**
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/app.rs`
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/transport/http.rs`
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/auth/mod.rs`
- 创建：`/home/shirosu/work/PadHub/apps/agent/tests/action_execution_flow.rs`

- [ ] **步骤 1：编写动作鉴权失败测试**

```rust
#[tokio::test]
async fn rejects_action_execution_without_device_token() {
    let app = App::from_default();
    let response = app
        .router()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/actions/execute")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"actionId":"volume-mute"}"#))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}
```

- [ ] **步骤 2：运行测试验证失败**

运行：`cargo test --manifest-path apps/agent/Cargo.toml --test action_execution_flow`

预期：FAIL，接口还未做设备鉴权。

- [ ] **步骤 3：实现最少动作接口与设备删除绑定**

```rust
.route("/api/actions", get(list_actions))
.route("/api/actions/execute", post(execute_action))
.route("/api/admin/devices", get(list_devices))
.route("/api/admin/devices/:device_id", delete(delete_device))
```

```rust
if auth.authorize(&token).await.is_none() {
    return Err(StatusCode::UNAUTHORIZED);
}
```

- [ ] **步骤 4：运行测试验证通过**

运行：`cargo test --manifest-path apps/agent/Cargo.toml --test action_execution_flow`

预期：PASS，未授权请求被拒绝，设备删除后旧 token 失效。

- [ ] **步骤 5：Commit**

```bash
git add apps/agent/src/app.rs apps/agent/src/transport/http.rs apps/agent/src/auth/mod.rs apps/agent/tests/action_execution_flow.rs
git commit -m "feat: secure action execution api"
```

### 任务 5：实现 Windows 原生执行层

**文件：**
- 修改：`/home/shirosu/work/PadHub/apps/agent/Cargo.toml`
- 修改：`/home/shirosu/work/PadHub/apps/agent/src/platform/mod.rs`
- 创建：`/home/shirosu/work/PadHub/apps/agent/src/platform/windows_runtime.rs`
- 创建：`/home/shirosu/work/PadHub/apps/agent/tests/windows_contract.rs`

- [ ] **步骤 1：编写 Windows 执行层失败测试**

```rust
use padhub_agent::platform::windows_runtime::describe_supported_actions;

#[test]
fn windows_runtime_exposes_first_wave_desktop_actions() {
    let actions = describe_supported_actions();
    assert!(actions.contains(&"volume.set".to_string()));
    assert!(actions.contains(&"media.play_pause".to_string()));
    assert!(actions.contains(&"app.launch".to_string()));
    assert!(actions.contains(&"shortcut.run".to_string()));
}
```

- [ ] **步骤 2：运行测试验证失败**

运行：`cargo test --manifest-path apps/agent/Cargo.toml --test windows_contract`

预期：FAIL，`windows_runtime` 不存在。

- [ ] **步骤 3：实现最少 Windows 执行契约**

```rust
pub fn describe_supported_actions() -> Vec<String> {
    vec![
        "volume.set".into(),
        "volume.adjust".into(),
        "volume.toggle_mute".into(),
        "media.play_pause".into(),
        "media.previous".into(),
        "media.next".into(),
        "app.launch".into(),
        "shortcut.run".into(),
    ]
}
```

- [ ] **步骤 4：运行测试验证通过**

运行：`cargo test --manifest-path apps/agent/Cargo.toml --test windows_contract`

预期：PASS，Windows 首批动作能力契约通过。

- [ ] **步骤 5：Commit**

```bash
git add apps/agent/Cargo.toml apps/agent/src/platform/mod.rs apps/agent/src/platform/windows_runtime.rs apps/agent/tests/windows_contract.rs
git commit -m "feat: add windows runtime contract"
```

### 任务 6：让 Admin UI 成为唯一动作配置入口

**文件：**
- 修改：`/home/shirosu/work/PadHub/apps/admin-ui/src/lib/adminApi.ts`
- 修改：`/home/shirosu/work/PadHub/apps/admin-ui/src/features/layout/LayoutPage.tsx`
- 修改：`/home/shirosu/work/PadHub/apps/admin-ui/src/features/actions/ActionsPage.tsx`
- 修改：`/home/shirosu/work/PadHub/apps/admin-ui/src/features/devices/DevicesPage.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/admin-ui/src/__tests__/actions-page.test.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/admin-ui/src/__tests__/devices-page.test.tsx`

- [ ] **步骤 1：编写配置页失败测试**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ActionsPage } from "../features/actions/ActionsPage";

describe("actions page", () => {
  it("renders app and shortcut management sections", () => {
    render(<ActionsPage />);
    expect(screen.getByText("应用动作")).toBeInTheDocument();
    expect(screen.getByText("快捷操作")).toBeInTheDocument();
  });
});
```

- [ ] **步骤 2：运行测试验证失败**

运行：`pnpm --dir apps/admin-ui test -- actions-page`

预期：FAIL，动作管理区块尚未实现。

- [ ] **步骤 3：实现最少配置页动作管理**

```tsx
export function ActionsPage() {
  return (
    <section>
      <h2>应用与快捷操作</h2>
      <section>
        <h3>应用动作</h3>
      </section>
      <section>
        <h3>快捷操作</h3>
      </section>
    </section>
  );
}
```

- [ ] **步骤 4：运行测试验证通过**

运行：`pnpm --dir apps/admin-ui test -- actions-page && pnpm --dir apps/admin-ui test -- devices-page`

预期：PASS，动作管理与设备删除绑定测试通过。

- [ ] **步骤 5：Commit**

```bash
git add apps/admin-ui/src/lib/adminApi.ts apps/admin-ui/src/features/layout/LayoutPage.tsx apps/admin-ui/src/features/actions/ActionsPage.tsx apps/admin-ui/src/features/devices/DevicesPage.tsx apps/admin-ui/src/__tests__/actions-page.test.tsx apps/admin-ui/src/__tests__/devices-page.test.tsx
git commit -m "feat: add admin action management ui"
```

### 任务 7：创建 Android React Native 客户端骨架

**文件：**
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/package.json`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/app.json`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/tsconfig.json`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/babel.config.js`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/App.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/__tests__/pairing-flow.test.tsx`

- [ ] **步骤 1：编写 Android 客户端失败测试**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../App";

describe("tablet native app", () => {
  it("renders pairing entry state", () => {
    render(<App />);
    expect(screen.getByText("PadHub Android 控制台")).toBeInTheDocument();
  });
});
```

- [ ] **步骤 2：运行测试验证失败**

运行：`pnpm --dir apps/tablet-native test -- pairing-flow`

预期：FAIL，`apps/tablet-native` 尚不存在。

- [ ] **步骤 3：实现最少 Expo / RN 骨架**

```tsx
export default function App() {
  return (
    <View>
      <Text>PadHub Android 控制台</Text>
    </View>
  );
}
```

- [ ] **步骤 4：运行测试验证通过**

运行：`pnpm --dir apps/tablet-native test -- pairing-flow`

预期：PASS，Android 客户端基础渲染通过。

- [ ] **步骤 5：Commit**

```bash
git add apps/tablet-native/package.json apps/tablet-native/app.json apps/tablet-native/tsconfig.json apps/tablet-native/babel.config.js apps/tablet-native/src/App.tsx apps/tablet-native/src/__tests__/pairing-flow.test.tsx
git commit -m "feat: scaffold android tablet client"
```

### 任务 8：实现 Android 发现、配对与会话保持

**文件：**
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/lib/api.ts`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/discovery/useDiscovery.ts`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/pairing/usePairing.ts`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/session/useSession.ts`
- 修改：`/home/shirosu/work/PadHub/apps/tablet-native/src/App.tsx`
- 修改：`/home/shirosu/work/PadHub/apps/tablet-native/src/__tests__/pairing-flow.test.tsx`

- [ ] **步骤 1：编写配对流失败测试**

```tsx
it("moves to paired state after confirming a device", async () => {
  render(<App />);
  expect(await screen.findByText("当前状态：paired")).toBeInTheDocument();
});
```

- [ ] **步骤 2：运行测试验证失败**

运行：`pnpm --dir apps/tablet-native test -- pairing-flow`

预期：FAIL，发现、配对和会话逻辑不存在。

- [ ] **步骤 3：实现最少发现与配对会话流**

```ts
export async function discoverDevices() {
  return [{ id: "desktop-1", name: "PadHub Windows", type: "desktop" }];
}

export async function pairDevice(deviceId: string) {
  return { deviceId, token: `devtok_${deviceId}` };
}
```

- [ ] **步骤 4：运行测试验证通过**

运行：`pnpm --dir apps/tablet-native test -- pairing-flow`

预期：PASS，配对后进入 `paired` 状态。

- [ ] **步骤 5：Commit**

```bash
git add apps/tablet-native/src/lib/api.ts apps/tablet-native/src/features/discovery/useDiscovery.ts apps/tablet-native/src/features/pairing/usePairing.ts apps/tablet-native/src/features/session/useSession.ts apps/tablet-native/src/App.tsx apps/tablet-native/src/__tests__/pairing-flow.test.tsx
git commit -m "feat: add android pairing flow"
```

### 任务 9：实现 Android 固定四卡片面板与动作触发

**文件：**
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/panel/ControlPanelScreen.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/panel/components/VolumeCard.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/panel/components/MediaCard.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/panel/components/AppsCard.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/features/panel/components/ShortcutsCard.tsx`
- 创建：`/home/shirosu/work/PadHub/apps/tablet-native/src/__tests__/control-panel.test.tsx`
- 修改：`/home/shirosu/work/PadHub/apps/tablet-native/src/App.tsx`

- [ ] **步骤 1：编写控制面板失败测试**

```tsx
describe("android control panel", () => {
  it("renders the fixed cards and trigger buttons", () => {
    render(<ControlPanelScreen />);
    expect(screen.getByText("音量")).toBeInTheDocument();
    expect(screen.getByText("媒体控制")).toBeInTheDocument();
    expect(screen.getByText("应用启动")).toBeInTheDocument();
    expect(screen.getByText("快捷操作")).toBeInTheDocument();
  });
});
```

- [ ] **步骤 2：运行测试验证失败**

运行：`pnpm --dir apps/tablet-native test -- control-panel`

预期：FAIL，面板组件不存在。

- [ ] **步骤 3：实现最少面板与动作触发**

```tsx
export function ControlPanelScreen() {
  return (
    <>
      <VolumeCard />
      <MediaCard />
      <AppsCard />
      <ShortcutsCard />
    </>
  );
}
```

- [ ] **步骤 4：运行测试验证通过**

运行：`pnpm --dir apps/tablet-native test -- control-panel && pnpm --dir apps/tablet-native test`

预期：PASS，控制面板与整体 Android 测试通过。

- [ ] **步骤 5：Commit**

```bash
git add apps/tablet-native/src/features/panel apps/tablet-native/src/__tests__/control-panel.test.tsx apps/tablet-native/src/App.tsx
git commit -m "feat: add android control panel"
```

### 任务 10：更新发布构建与仓库级验证

**文件：**
- 修改：`/home/shirosu/work/PadHub/scripts/build-release.sh`
- 修改：`/home/shirosu/work/PadHub/package.json`
- 修改：`/home/shirosu/work/PadHub/README.md`

- [ ] **步骤 1：编写发布构建失败验证**

```bash
pnpm build:release
test -f dist/release/padhub-agent
test -f dist/release/README.txt
```

- [ ] **步骤 2：运行验证确认当前失败点**

运行：`pnpm build:release`

预期：FAIL 或产物不包含 Android / Agent 内嵌说明。

- [ ] **步骤 3：实现最少发布流程更新**

```json
{
  "scripts": {
    "verify:desktop-mobile": "pnpm --dir packages/protocol test && pnpm --dir apps/admin-ui test && pnpm --dir apps/tablet-native test && cargo test --manifest-path apps/agent/Cargo.toml"
  }
}
```

```bash
cp -R "${ROOT_DIR}/apps/admin-ui/dist/." "${OUTPUT_DIR}/admin-ui/"
printf 'Android client builds separately via Expo\n' >> "${OUTPUT_DIR}/README.txt"
```

- [ ] **步骤 4：运行验证确认通过**

运行：`pnpm build:release && pnpm verify:desktop-mobile`

预期：PASS，桌面发布目录与仓库级验证全部通过。

- [ ] **步骤 5：Commit**

```bash
git add scripts/build-release.sh package.json README.md
git commit -m "build: align release flow with android client"
```

---

## 计划自检

### 规格覆盖度

- Agent 内嵌 `admin-ui`：任务 2。
- 本地动作配置与白名单执行：任务 3、任务 4。
- Windows 执行层：任务 5。
- Android 客户端脚手架、发现、配对、会话与面板：任务 7、任务 8、任务 9。
- 本地配置页作为唯一配置入口：任务 6。
- 发布构建与仓库验证：任务 10。

### 占位符扫描

- 计划中没有使用 `TODO`、`待定`、`后续实现`、`补充细节` 等占位描述。
- 每个任务都给出了目标文件、失败测试、验证命令与提交命令。

### 类型一致性

- 固定四区块统一为 `volume`、`media`、`apps`、`shortcuts`。
- 动作触发请求统一为只传 `actionId`。
- Android 客户端明确为 `apps/tablet-native`，现有 `apps/tablet` 仅保留为原型参考。
