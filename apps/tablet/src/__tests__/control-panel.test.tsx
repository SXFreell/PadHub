import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ControlPanelScreen } from "../features/panel/ControlPanelScreen";

describe("control panel", () => {
  it("renders the four fixed cards", () => {
    render(<ControlPanelScreen />);

    expect(screen.getByText("音量")).toBeInTheDocument();
    expect(screen.getByText("媒体控制")).toBeInTheDocument();
    expect(screen.getByText("应用启动")).toBeInTheDocument();
    expect(screen.getByText("快捷操作")).toBeInTheDocument();
  });
});
