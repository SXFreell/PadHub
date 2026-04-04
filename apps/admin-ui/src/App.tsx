import { useState, type ComponentType } from "react";
import { OverviewPage } from "./features/overview/OverviewPage";
import { LayoutPage } from "./features/layout/LayoutPage";
import { ActionsPage } from "./features/actions/ActionsPage";
import { DevicesPage } from "./features/devices/DevicesPage";
import { SettingsPage } from "./features/settings/SettingsPage";

type PageConfig = { label: string; component: ComponentType };

const navItems: PageConfig[] = [
  { label: "概览", component: OverviewPage },
  { label: "布局与卡片", component: LayoutPage },
  { label: "应用与快捷操作", component: ActionsPage },
  { label: "设备管理", component: DevicesPage },
  { label: "服务设置", component: SettingsPage }
];

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const ActivePage = navItems[activeIndex].component;

  return (
    <div className="app-shell">
      <header>
        <h1>PadHub 配置中心</h1>
      </header>
      <nav aria-label="PadHub 管理导航">
        {navItems.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-current={activeIndex === index ? "page" : undefined}
            onClick={() => setActiveIndex(index)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <main>
        <ActivePage />
      </main>
    </div>
  );
}
