import { render, screen } from "@testing-library/react";
import { ActionsPage } from "../features/actions/ActionsPage";
import { fetchActionCatalog } from "../lib/adminApi";

vi.mock("../lib/adminApi", async () => {
  const actual = await vi.importActual("../lib/adminApi");
  return {
    ...actual,
    fetchActionCatalog: vi.fn()
  };
});

it("renders action management as the single configuration entry", async () => {
  vi.mocked(fetchActionCatalog).mockResolvedValue({
    appActions: [{ id: "app-1", name: "打开 QQ 音乐" }],
    quickActions: [{ id: "quick-1", name: "静音" }]
  });

  render(<ActionsPage />);

  expect(screen.getByRole("heading", { name: "动作配置中心" })).toBeInTheDocument();
  expect(
    screen.getByText("这里是唯一的动作配置入口，布局区块只引用这里的动作。")
  ).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "应用动作" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "快捷操作" })).toBeInTheDocument();
  expect(await screen.findByText("打开 QQ 音乐")).toBeInTheDocument();
  expect(screen.getByText("静音")).toBeInTheDocument();
});

it("shows an error message when the action catalog cannot be loaded", async () => {
  vi.mocked(fetchActionCatalog).mockRejectedValue(new Error("network"));

  render(<ActionsPage />);

  expect(await screen.findByText("动作列表加载失败，请稍后重试。")).toBeInTheDocument();
});
