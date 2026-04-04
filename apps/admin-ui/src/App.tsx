import { OverviewPage } from "./features/overview/OverviewPage";
import { LayoutPage } from "./features/layout/LayoutPage";
import { ActionsPage } from "./features/actions/ActionsPage";
import { DevicesPage } from "./features/devices/DevicesPage";
import { SettingsPage } from "./features/settings/SettingsPage";

const navItems = [
  { label: "概览", component: OverviewPage },
  { label: "布局与卡片", component: LayoutPage },
  { label: "应用与快捷操作", component: ActionsPage },
  { label: "设备管理", component: DevicesPage },
  { label: "服务设置", component: SettingsPage }
];

export default function App() {
  return (
    <div className="app-shell">
      <header>
        <h1>PadHub 配置中心</h1>
      </header>
      <nav>
        {navItems.map(item => (
          <span key={item.label}>{item.label}</span>
        ))}
      </nav>
      <main>
        <OverviewPage />
        <LayoutPage />
        <ActionsPage />
        <DevicesPage />
        <SettingsPage />
      </main>
    </div>
  );
}
