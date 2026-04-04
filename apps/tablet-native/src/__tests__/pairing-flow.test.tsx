import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "../App";

describe("android pairing flow", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("moves to paired state after confirming a device", async () => {
    render(<App />);

    expect(await screen.findByText("PadHub Windows")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "开始配对" }));

    expect(await screen.findByText("当前状态：challenge_ready")).toBeTruthy();
    expect(screen.getByText("配对码：PAIR-1001")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("配对码输入"), {
      target: { value: "PAIR-1001" }
    });

    fireEvent.click(screen.getByRole("button", { name: "确认配对" }));

    await waitFor(() => {
      expect(screen.getByText("当前状态：paired")).toBeTruthy();
    });
    expect(screen.getByText("设备令牌：devtok_desktop-1")).toBeTruthy();
  });
});
