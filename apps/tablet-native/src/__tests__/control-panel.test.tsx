import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ControlPanelScreen } from "../features/panel/ControlPanelScreen";

describe("android control panel", () => {
  it("renders the fixed cards and can trigger a configured action", async () => {
    render(<ControlPanelScreen />);

    expect(await screen.findByText("音量")).toBeTruthy();
    expect(screen.getByText("媒体控制")).toBeTruthy();
    expect(screen.getByText("应用启动")).toBeTruthy();
    expect(screen.getByText("快捷操作")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "打开记事本" }));

    await waitFor(() => {
      expect(screen.getByText("最近执行：action_open_notepad")).toBeTruthy();
    });
  });
});
