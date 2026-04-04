import { render, screen } from "@testing-library/react";
import App from "../App";

describe("android tablet scaffold", () => {
  it("renders the android control shell", () => {
    render(<App />);

    expect(screen.getByText("PadHub Android 控制台")).toBeTruthy();
    expect(screen.getByText("局域网桌面控制中心")).toBeTruthy();
  });
});
