import { render, screen, within } from "@testing-library/react";
import App from "../App";

it("renders configuration shell with key sections", () => {
  render(<App />);

  expect(screen.getByText("PadHub 配置中心")).toBeInTheDocument();
  const nav = screen.getByRole("navigation");
  expect(within(nav).getByText("布局与卡片")).toBeInTheDocument();
});
